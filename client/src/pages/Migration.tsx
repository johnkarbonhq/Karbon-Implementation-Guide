import { Layout } from "@/components/Layout";
import { useUploads, useCreateUpload } from "@/hooks/use-uploads";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { UploadCloud, FileSpreadsheet, Loader2, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { useRef, useState } from "react";
import { format } from "date-fns";

export default function Migration() {
  const { data: uploads, isLoading } = useUploads();
  const createUpload = useCreateUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    // Auto-detect type based on name or default to 'contacts' for MVP
    const type = file.name.toLowerCase().includes("work") ? "work_templates" : "contacts";
    formData.append("fileType", type);
    
    createUpload.mutate(formData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "processing":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Processing</Badge>;
      case "valid":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-3 h-3 mr-1" /> Valid</Badge>;
      case "invalid":
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><AlertCircle className="w-3 h-3 mr-1" /> Invalid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <Layout>
       <div className="space-y-8 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-slate-900">Data Migration</h2>
            <p className="text-muted-foreground mt-2">Import your contacts and work templates.</p>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" size="sm">
               <Download className="w-4 h-4 mr-2" /> Contacts Template
             </Button>
             <Button variant="outline" size="sm">
               <Download className="w-4 h-4 mr-2" /> Work Template
             </Button>
          </div>
        </div>

        {/* Upload Area */}
        <div 
          className={`
            border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 cursor-pointer
            ${dragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            ref={fileInputRef}
            type="file"
            className="hidden" 
            accept=".csv,.xlsx,.xls"
            onChange={handleChange}
          />
          <div className="w-16 h-16 rounded-full bg-blue-50 text-primary flex items-center justify-center mx-auto mb-4">
            {createUpload.isPending ? <Loader2 className="w-8 h-8 animate-spin"/> : <UploadCloud className="w-8 h-8" />}
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">
            {createUpload.isPending ? "Uploading..." : "Click or drag file to upload"}
          </h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            Support for CSV and Excel files. We'll validate your data automatically after upload.
          </p>
        </div>

        {/* Recent Uploads */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle>Migration History</CardTitle>
            <CardDescription>Recent file uploads and their validation status.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
               <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
            ) : uploads?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No files uploaded yet.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Filename</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {uploads?.map((upload) => (
                    <TableRow key={upload.id}>
                      <TableCell className="font-medium flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                        {upload.filename}
                      </TableCell>
                      <TableCell className="capitalize">{upload.fileType.replace("_", " ")}</TableCell>
                      <TableCell className="text-slate-500">
                        {upload.createdAt && format(new Date(upload.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>{getStatusBadge(upload.status)}</TableCell>
                      <TableCell className="text-right">
                        {upload.status === "invalid" && (
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                            View Errors
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
