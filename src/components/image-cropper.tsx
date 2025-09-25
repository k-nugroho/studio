
'use client';

import React, { useState, useRef } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { Button } from './ui/button';
import { Loader2, Upload, Crop as CropIcon } from 'lucide-react';
import { Input } from './ui/input';

interface ImageCropperProps {
  onCrop: (imageDataUrl: string) => void;
  isUploading?: boolean;
  aspect?: number;
}

export default function ImageCropper({ onCrop, isUploading, aspect }: ImageCropperProps) {
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        aspect ? aspect : width / height, // Use dynamic aspect if not provided
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  }

  function getCroppedImgDataUrl(): string | undefined {
    const image = imgRef.current;
    if (!image || !completedCrop) {
      return;
    }

    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = Math.floor(completedCrop.width * scaleX);
    canvas.height = Math.floor(completedCrop.height * scaleY);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    const cropX = completedCrop.x * scaleX;
    const cropY = completedCrop.y * scaleY;

    ctx.drawImage(
      image,
      cropX,
      cropY,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL('image/jpeg');
  }

  const handleApplyCrop = () => {
    const dataUrl = getCroppedImgDataUrl();
    if (dataUrl) {
        onCrop(dataUrl);
    }
  }
  
  return (
    <div className="space-y-4">
      <Input
        type="file"
        accept="image/jpeg, image/png, image/gif"
        onChange={onSelectFile}
        ref={fileInputRef}
        className="hidden"
      />
      {!imgSrc && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="w-4 h-4 mr-2" />
          Choose an Image
        </Button>
      )}

      {imgSrc && (
        <>
          <div className="flex justify-center bg-muted rounded-lg" style={{ maxHeight: '60vh', overflow: 'hidden' }}>
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={aspect}
              className="max-h-[55vh]"
            >
              <img
                ref={imgRef}
                alt="Crop me"
                src={imgSrc}
                onLoad={onImageLoad}
              />
            </ReactCrop>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => { setImgSrc(''); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                Change Image
            </Button>
            <Button onClick={handleApplyCrop} disabled={!completedCrop || isUploading} type="button">
              {isUploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CropIcon className="w-4 h-4 mr-2" />
              )}
              Apply Crop
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
