
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import * as XLSX from 'xlsx';
import { Link } from "@/types/link";
import { useAuth } from "@/contexts/AuthContext";

interface ExcelImportProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (links: Omit<Link, 'id' | 'created_at' | 'display_order'>[]) => void;
}

const ExcelImport = ({ isOpen, onClose, onImport }: ExcelImportProps) => {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.match(/\.(xlsx|xls)$/)) {
        toast({
          title: "Invalid file format",
          description: "Please select an Excel file (.xlsx or .xls)",
          variant: "destructive"
        });
        return;
      }
      setFile(selectedFile);
      previewFile(selectedFile);
    }
  };

  const previewFile = async (file: File) => {
    setIsLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      
      // Show first 5 rows for preview
      setPreview(jsonData.slice(0, 5));
    } catch (error) {
      console.error('Error reading file:', error);
      toast({
        title: "Error reading file",
        description: "Please check if the file is a valid Excel format",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setIsLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Map Excel data to Link format (removed image_url mapping)
      const mappedLinks = jsonData.map((row: any) => ({
        url: row.url || row.URL || '',
        title: row.title || row.Title || '',
        description: row.description || row.Description || '',
        main_category: row.main_category || row['Main Category'] || row.category || row.Category || '',
        sub_category: row.sub_category || row['Sub Category'] || row.subcategory || row.Subcategory || '',
        image_url: '', // Always empty - thumbnails will be generated automatically
        user_id: user?.id || ''
      })).filter(link => link.url && link.title && link.main_category && link.user_id); // Filter out incomplete rows

      if (mappedLinks.length === 0) {
        toast({
          title: "No valid data found",
          description: "Please ensure your Excel file has columns: url, title, main_category",
          variant: "destructive"
        });
        return;
      }

      onImport(mappedLinks);
      toast({
        title: "Import successful",
        description: `Imported ${mappedLinks.length} links successfully`
      });
      handleClose();
    } catch (error) {
      console.error('Error importing file:', error);
      toast({
        title: "Import failed",
        description: "There was an error importing your file",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreview([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onClose();
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        url: 'https://example.com',
        title: 'Example Link',
        description: 'This is an example description',
        main_category: 'Design',
        sub_category: 'Tools'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Links');
    XLSX.writeFile(workbook, 'links_template.xlsx');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Import Links from Excel
          </DialogTitle>
          <DialogDescription>
            Upload an Excel file (.xlsx or .xls) to import multiple links at once. Thumbnails will be generated automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="excel-file">Select Excel File</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadTemplate}
              className="text-xs"
            >
              Download Template
            </Button>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Input
              id="excel-file"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              ref={fileInputRef}
              className="hidden"
            />
            
            {!file ? (
              <div className="space-y-2">
                <FileSpreadsheet className="h-8 w-8 text-gray-400 mx-auto" />
                <div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Excel File
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  Required columns: url, title, main_category
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFile(null);
                      setPreview([]);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {preview.length > 0 && (
            <div className="space-y-2">
              <Label>Preview (first 5 rows)</Label>
              <div className="border rounded-lg p-3 bg-gray-50 max-h-40 overflow-auto">
                <pre className="text-xs whitespace-pre-wrap">
                  {JSON.stringify(preview, null, 2)}
                </pre>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleImport}
              disabled={!file || isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {isLoading ? "Importing..." : "Import Links"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExcelImport;
