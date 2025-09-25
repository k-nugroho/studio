
'use client';

import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from 'react-image-crop';
import heic2any from 'heic2any';

interface ImageUploaderProps {
  onCrop: (imageDataUrl: string) => Promise<void>;
  onUploadStart: () => void;
  onUploadComplete: () => void;
  isUploading: boolean;
  aspect?: number;
  circularCrop?: boolean;
}

function getCroppedImg(
  image: HTMLImageElement,
  crop: PixelCrop,
): Promise<string> {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        return Promise.reject(new Error('Canvas context not available'));
    }

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
    );

    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                return;
            }
            resolve(URL.createObjectURL(blob));
        }, 'image/jpeg');
    });
}


export default function ImageCropper({ 
    onCrop, 
    onUploadStart, 
    onUploadComplete, 
    isUploading, 
    aspect = 16 / 9, 
    circularCrop = false 
}: ImageUploaderProps) {
  const [imgSrc, setImgSrc] = useState('');
  const imgRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const { toast } = useToast();

  const onSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images.
      const file = e.target.files[0];

      // Check for HEIC/HEIF format
      if (file.type === 'image/heic' || file.type === 'image/heif' || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
        toast({ title: "Converting HEIC file...", description: "This might take a moment." });
        try {
          const convertedBlob = await heic2any({
            blob: file,
            toType: 'image/jpeg',
            quality: 0.8,
          });
          const reader = new FileReader();
          reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
          reader.readAsDataURL(Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob);
        } catch (error) {
          console.error("HEIC conversion error:", error);
          toast({ variant: 'destructive', title: "HEIC Conversion Failed", description: "Could not process the HEIC file." });
        }
      } else {
        const reader = new FileReader();
        reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
        reader.readAsDataURL(file);
      }
    }
  };

  const handleUpload = async () => {
    if (!imgRef.current || !completedCrop) {
        toast({
            variant: "destructive",
            title: "Crop not completed",
            description: "Please select and crop an image before uploading.",
        });
        return;
    }

    const canvas = document.createElement("canvas");
    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
        toast({ variant: "destructive", title: "Error", description: "Failed to process image." });
        return;
    }

    ctx.drawImage(
        image,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        completedCrop.width,
        completedCrop.height
    );
    
    const base64Image = canvas.toDataURL("image/jpeg");

    onUploadStart();
    try {
      await onCrop(base64Image);
    } catch (error) {
       // Parent handles toast
    } finally {
       onUploadComplete();
    }
  };
  
  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const newCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        aspect,
        width,
        height,
      ),
      width,
      height,
    )
    setCrop(newCrop)
  }

  return (
    <div className="space-y-4">
      <Input type="file" accept="image/*,.heic,.heif" onChange={onSelectFile} />
      
      {imgSrc && (
        <div className="flex justify-center p-2 rounded-md bg-muted overflow-auto max-h-[60vh]">
            <ReactCrop
              crop={crop}
              onChange={c => setCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
              circularCrop={circularCrop}
            >
              <img
                ref={imgRef}
                alt="Crop me"
                src={imgSrc}
                onLoad={onImageLoad}
                className="max-h-[55vh]"
              />
            </ReactCrop>
        </div>
      )}

      {imgSrc && (
        <Button onClick={handleUpload} disabled={isUploading || !completedCrop} className="w-full">
            {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Upload Cropped Image
        </Button>
      )}
    </div>
  );
}
