import { useEffect, useState } from 'react';
import { Copy, KeyRound, Plus, Ban, Check, FileCode2 } from 'lucide-react';
import agentInstructions from '../../docs/agent-access.md?raw';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

type KeyMetadata = { id: string; name: string; created_at: string; expires_at: string; revoked_at: string | null; last_used_at: string | null };
const endpoint = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/save-link`;

export default function AgentAccessDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [keys, setKeys] = useState<KeyMetadata[]>([]);
  const [name, setName] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const invoke = async (body: Record<string, string>) => {
    const { data, error } = await supabase.functions.invoke('agent-keys', { body });
    if (error || data?.error) throw new Error('Unable to manage access keys. Please try again.');
    return data;
  };
  useEffect(() => {
    if (!open) { setSecret(''); setName(''); setCopied(false); return; }
    let active = true;
    setLoading(true); setFailed(false);
    invoke({ action: 'list' }).then(data => { if (active) setKeys(data.keys); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open]);
  const create = async () => {
    setBusy(true);
    try {
      const data = await invoke({ action: 'create', name: name.trim() });
      setSecret(data.key); setCopied(false); setName(''); setKeys(previous => [data.metadata, ...previous]);
    } catch { toast({ title: 'Key creation failed', description: 'Please try again.', variant: 'destructive' }); }
    finally { setBusy(false); }
  };
  const revoke = async (id: string) => {
    if (!window.confirm('Revoke this key? The connected agent will lose access immediately.')) return;
    setBusy(true);
    try {
      await invoke({ action: 'revoke', id });
      setKeys(previous => previous.map(key => key.id === id ? { ...key, revoked_at: new Date().toISOString() } : key));
      setSecret('');
    } catch { toast({ title: 'Revocation failed', variant: 'destructive' }); }
    finally { setBusy(false); }
  };
  const copy = async (value: string, isSecret = false) => {
    try { await navigator.clipboard.writeText(value); if (isSecret) setCopied(true); }
    catch { toast({ title: 'Clipboard unavailable', variant: 'destructive' }); }
  };
  return <Dialog open={open} onOpenChange={value => { if (!busy) onOpenChange(value); }}>
    <DialogContent className="max-w-xl max-h-[85dvh] overflow-y-auto rounded-3xl border-border/60 bg-sheet-surface/95 backdrop-blur-2xl p-6 sm:p-8">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-xl"><KeyRound className="h-5 w-5 text-brand" /> Agent Access</DialogTitle>
        <DialogDescription>Save-only access · Keys expire after 90 days</DialogDescription>
      </DialogHeader>
      <form className="space-y-3" onSubmit={event => { event.preventDefault(); void create(); }}>
        <Label htmlFor="agent-key-name">Key name</Label>
        <div className="flex gap-2">
          <Input id="agent-key-name" value={name} onChange={event => setName(event.target.value)} maxLength={80} placeholder="Research assistant" required disabled={busy || loading || failed || !!secret} className="min-w-0 bg-sheet-input rounded-xl" />
          <Button type="submit" disabled={busy || loading || failed || !name.trim() || !!secret} className="rounded-full shrink-0"><Plus className="h-4 w-4" /> Create</Button>
        </div>
      </form>
      {secret && <div className="space-y-3 border-y border-border py-4">
        <p className="text-sm font-medium">Copy this key now. It won’t be shown again.</p>
        <div className="flex gap-2">
          <Input type="password" readOnly value={secret} aria-label="New access key" autoComplete="off" className="font-mono min-w-0" />
          <Button variant="outline" onClick={() => copy(secret, true)} aria-label="Copy access key" title="Copy access key" size="icon">{copied ? <Check /> : <Copy />}</Button>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setSecret('')}>Done</Button>
      </div>}
      <div className="space-y-2">
        <Label htmlFor="agent-endpoint">Save link URL</Label>
        <div className="flex gap-2"><Input id="agent-endpoint" value={endpoint} readOnly className="font-mono text-xs min-w-0" /><Button variant="ghost" size="icon" title="Copy save link URL" aria-label="Copy save link URL" onClick={() => copy(endpoint)}><Copy /></Button></div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => copy(agentInstructions)}><FileCode2 className="h-4 w-4" /> Copy agent setup</Button>
      </div>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Your keys</h3>
        {loading ? <p className="text-sm text-muted-foreground">Loading…</p> : failed ? <p role="alert" className="text-sm text-destructive">Unable to load keys. Close and try again.</p> : keys.length === 0 ? <p className="text-sm text-muted-foreground">No access keys</p> : <ul className="divide-y divide-border">
          {keys.map(key => {
            const inactive = !!key.revoked_at || new Date(key.expires_at) <= new Date();
            return <li key={key.id} className="flex items-center gap-3 py-3">
              <KeyRound className="h-4 w-4 text-muted-foreground shrink-0" />
              <div className="min-w-0 flex-1"><p className="font-medium text-sm break-words">{key.name}</p><p className="text-xs text-muted-foreground">{key.revoked_at ? 'Revoked' : inactive ? 'Expired' : `Expires ${new Date(key.expires_at).toLocaleDateString()}`}</p></div>
              {!inactive && <Button variant="ghost" size="icon" title={`Revoke ${key.name}`} aria-label={`Revoke ${key.name}`} disabled={busy} onClick={() => revoke(key.id)} className="text-destructive"><Ban className="h-4 w-4" /></Button>}
            </li>;
          })}
        </ul>}
      </div>
    </DialogContent>
  </Dialog>;
}