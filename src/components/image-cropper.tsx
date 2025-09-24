
'use client';

import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Progress } from './ui/progress';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
  onCrop: (imageDataUrl: string) => Promise<void>;
  onUploadStart: () => void;
  onUploadComplete: () => void;
  isUploading: boolean;
}

export default function ImageCropper({ onCrop, onUploadStart, onUploadComplete, isUploading }: ImageUploaderProps) {
  const [imgSrc, setImgSrc] = useState('');
  const { toast } = useToast();

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!imgSrc) {
      toast({
        variant: "destructive",
        title: "No file selected",
        description: "Please select an image file to upload.",
      });
      return;
    }

    onUploadStart();
    try {
      // The onCrop function now contains the full upload logic including progress.
      await onCrop(imgSrc);
    } catch (error) {
      // Error is now handled inside parent component's onCrop implementation
    } finally {
      // onUploadComplete is called from within the onCrop implementation now
    }
  };
  
  return (
    <div className="space-y-4">
      <Input type="file" accept="image/*" onChange={onSelectFile} />
      
      {imgSrc && (
        <div className="flex justify-center border p-2 rounded-md">
            <img
                alt="Preview"
                src={imgSrc}
                className="max-h-[50vh] max-w-full"
            />
        </div>
      )}

      {imgSrc && (
        <Button onClick={handleUpload} disabled={isUploading} className="w-full">
            {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Upload Image
        </Button>
      )}
    </div>
  );
}
