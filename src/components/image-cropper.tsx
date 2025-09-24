
'use client';

import React, { useState, useRef } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageCropperProps {
  onCrop: (imageDataUrl: string) => Promise<void>;
  onUploadStart: () => void;
  onUploadComplete: () => void;
  isUploading: boolean;
}

export default function ImageCropper({ onCrop, onUploadStart, onUploadComplete, isUploading }: ImageCropperProps) {
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined);
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1, // Aspect ratio 1:1
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  }

  const handleCrop = async () => {
    const image = imgRef.current;
    const canvas = previewCanvasRef.current;

    if (!image || !canvas || !completedCrop) {
      throw new Error('Crop canvas does not exist');
    }
    
    onUploadStart();

    try {
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;
        
        const outputSize = 512;

        canvas.width = outputSize;
        canvas.height = outputSize;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('No 2d context');
        }

        const cropX = completedCrop.x * scaleX;
        const cropY = completedCrop.y * scaleY;
        const cropWidth = completedCrop.width * scaleX;
        const cropHeight = completedCrop.height * scaleY;

        ctx.drawImage(
            image,
            cropX,
            cropY,
            cropWidth,
            cropHeight,
            0,
            0,
            outputSize,
            outputSize
        );

        const base64Image = canvas.toDataURL('image/jpeg', 0.8);
        await onCrop(base64Image);
    } catch (error) {
        console.error("Cropping or Uploading failed:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "There was a problem processing your image. Check the console for details.",
        });
    } finally {
        onUploadComplete();
    }
  };
  
  return (
    <div className="space-y-4">
      <Input type="file" accept="image/*" onChange={onSelectFile} />
      {imgSrc && (
        <div className="flex justify-center">
            <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}
            circularCrop
            >
            <img
                ref={imgRef}
                alt="Crop me"
                src={imgSrc}
                onLoad={onImageLoad}
                className="max-h-[50vh]"
            />
            </ReactCrop>
        </div>
      )}
       <canvas ref={previewCanvasRef} className="hidden" />

      {completedCrop && (
        <Button onClick={handleCrop} disabled={isUploading} className="w-full">
            {isUploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Crop & Upload
        </Button>
      )}
    </div>
  );
}
