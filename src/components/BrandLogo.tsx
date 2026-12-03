import wordmark from '@/assets/nofomo-wordmark.svg.asset.json';
import darkWordmark from '@/assets/nofomo-wordmark-dark.svg.asset.json';
import monogram from '@/assets/nofomo-monogram.svg.asset.json';
import { cn } from '@/lib/utils';

export default function BrandLogo({ className, icon = false, appearance = 'auto' }: { className?: string; icon?: boolean; appearance?: 'auto' | 'dark' }) {
  return <span className={cn('relative inline-block shrink-0 align-middle', className)}>
    {icon ? <img src={monogram.url} alt="NoFOMO" className="h-full w-full object-contain" /> : appearance === 'dark' ?
      <img src={darkWordmark.url} alt="NoFOMO" className="h-full w-full object-contain" /> : <>
        <img src={wordmark.url} alt="NoFOMO" className="h-full w-full object-contain dark:hidden" />
        <img src={darkWordmark.url} alt="NoFOMO" className="hidden h-full w-full object-contain dark:block" />
      </>}
  </span>;
}