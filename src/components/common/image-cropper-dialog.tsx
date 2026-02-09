import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import Cropper from 'react-cropper';
import 'cropperjs/dist/cropper.css';

interface ImageCropperDialogProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    imageSrc: string | null;
    onCropComplete: (blob: Blob) => void;
    aspectRatio?: number;
    width?: number; // Target width for output
    height?: number; // Target height for output
}

const ImageCropperDialog = ({
    open,
    setOpen,
    imageSrc,
    onCropComplete,
    aspectRatio = 160 / 64,
    width = 160,
    height = 64,
}: ImageCropperDialogProps) => {
    const [cropper, setCropper] = useState<any>(null);

    const handleCrop = () => {
        if (typeof cropper !== 'undefined') {
            const canvas = cropper.getCroppedCanvas({
                width,
                height,
                fillColor: '#fff',
                imageSmoothingEnabled: true,
                imageSmoothingQuality: 'high',
            });

            canvas.toBlob((blob: Blob | null) => {
                if (blob) {
                    onCropComplete(blob);
                    setOpen(false);
                }
            }, 'image/png');
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-[700px] w-full">
                <DialogHeader>
                    <DialogTitle>Crop Image</DialogTitle>
                </DialogHeader>
                <div className="w-full flex justify-center bg-black/5 rounded-md overflow-hidden">
                    {imageSrc && (
                        <Cropper
                            style={{ height: 400, width: '100%' }}
                            zoomTo={0.5}
                            initialAspectRatio={aspectRatio}
                            aspectRatio={aspectRatio}
                            src={imageSrc}
                            viewMode={1}
                            minCropBoxHeight={10}
                            minCropBoxWidth={10}
                            background={false}
                            responsive={true}
                            autoCropArea={1}
                            checkOrientation={false}
                            onInitialized={(instance) => setCropper(instance)}
                            guides={true}
                        />
                    )}
                </div>
                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleCrop}>
                        Save Crop
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ImageCropperDialog;
