import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { create, uploadImages } from '@/http/generic-api';
import 'cropperjs/dist/cropper.css';
import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Cropper from 'react-cropper';
import toast from 'react-hot-toast';
import { IUpdate, IPersonalInformation } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';

interface UploaderProps {
    openUpload: boolean;
    setOpenUpload: (open: boolean) => void;
    setImgUrl: (url: string) => void;
    accept?: 'image' | 'video';
    file?: File;
    targetSize?: {
        width: number;
        height: number;
    };
    userId: string;
    refetch: () => void;
}

const ProfileUploader = ({ openUpload, setOpenUpload, setImgUrl, accept, file: initialFile, targetSize, userId, refetch }: UploaderProps) => {
    const [file, setFile] = useState<File | null>(initialFile || null);
    const [cropper, setCropper] = useState<any>(null);
    const [zoom, setZoom] = useState(1);
    const [initialZoom, setInitialZoom] = useState(1);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isZoomChanged, setIsZoomChanged] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (initialFile) {
            setFile(initialFile);
        }
    }, [initialFile]);

    const closeUploadModal = (value: boolean) => {
        setOpenUpload(value);
        setFile(null);
        setCropper(null);
        setZoom(1);
        setInitialZoom(1);
        setIsZoomChanged(false);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
    };

    const handleZoom = (value: number) => {
        setZoom(value);
        if (Math.abs(value - initialZoom) > 0.001) {
            setIsZoomChanged(true);
        } else {
            setIsZoomChanged(false);
        }

        if (cropper) {
            cropper.zoomTo(value);
        }
    };

    const handleResetZoom = () => {
        if (cropper) {
            cropper.reset();
        }
    };

    const setMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const file = e?.target?.files[0];
            if (file.type && accept?.includes(file.type.split('/')[0])) {
                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                }
                setFile(file ?? null);
                setInitialZoom(1);
                setIsZoomChanged(false);
            } else {
                toast.error('File not supported');
            }
        }
    };

    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setPreviewUrl(null);
        }
    }, [file]);

    const handleDone = async () => {
        if (!file) return;

        if (cropper && typeof cropper.getCroppedCanvas === 'function') {
            const options: any = {};
            if (targetSize) {
                options.width = targetSize.width;
                options.height = targetSize.height;
            }

            const canvas = cropper.getCroppedCanvas(options);

            if (!canvas) {
                toast.error('Failed to crop image. Canvas is empty.');
                return;
            }

            canvas.toBlob(async (blob: Blob | null) => {
                if (!blob) {
                    toast.error('Failed to create image blob');
                    return;
                }

                try {
                    setUploading(true);
                    const fileToUpload = new File([blob], file.name || 'image.png', { type: blob.type });
                    const formData = new FormData();
                    formData.append('media', fileToUpload);
                    formData.append('userId', userId);

                    const uploadResponse = (await uploadImages('images/upload', formData, () => { })) as any;
                    if (uploadResponse?.isSuccess) {
                        try {
                            const payload = removeEmptyKeysValues({
                                userId: userId,
                                imgUrl: uploadResponse.data,
                            }) as IUpdate;
                            await create<IUpdate, IPersonalInformation>('profiles/createAndUpdate', payload);
                            toast.success('Profile image updated successfully!');
                            const url = URL.createObjectURL(blob);
                            setImgUrl(url);
                            closeUploadModal(false);
                            refetch();
                        } catch (error) {
                            toast.error('Failed to update profile image link');
                            console.error(error);
                        }
                    } else {
                        throw new Error('Image upload failed');
                    }
                } catch (error) {
                    toast.error(error instanceof Error ? error.message : 'Failed to upload profile image');
                    console.error(error);
                } finally {
                    setUploading(false);
                }
            }, file.type || 'image/png');
        } else if (file.type.startsWith('video')) {
            const url = URL.createObjectURL(file);
            setImgUrl(url);
            closeUploadModal(false);
        }
    };


    return (
        <Dialog open={openUpload} onOpenChange={closeUploadModal}>
            <DialogContent className="max-w-[95vw] sm:max-w-[350px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Upload File</DialogTitle>
                </DialogHeader>
                <div className="bg-white overflow-hidden no-scrollbar p-2 sm:p-4">
                    {!file && !cropper && (
                        <form className="flex flex-col items-center py-8 sm:py-12">
                            <input type="file" hidden={true} ref={fileInputRef} onChange={setMediaFile} accept="image/*" />
                            <img
                                className="w-16 h-16 sm:w-20 sm:h-20 cursor-pointer hover:opacity-80 transition-opacity"
                                src="/images/upload-file.png"
                                alt="upload file"
                                onClick={() => fileInputRef.current?.click()}
                            />
                            <p className="mt-4 sm:mt-5 font-medium text-sm sm:text-base text-center px-4">Browse File to upload</p>
                        </form>
                    )}

                    {file && file.type.startsWith('image') && previewUrl && (
                        <div className="w-full h-full flex flex-col gap-y-3 sm:gap-y-4">
                            <Cropper
                                src={previewUrl}
                                style={{ height: '250px', width: '100%' }}
                                className="sm:!h-[300px]"
                                aspectRatio={targetSize ? targetSize.width / targetSize.height : NaN}
                                initialAspectRatio={targetSize ? targetSize.width / targetSize.height : NaN}
                                minCropBoxHeight={50}
                                minCropBoxWidth={50}
                                guides={false}
                                background={false}
                                checkOrientation={false}
                                viewMode={0}
                                dragMode="move"
                                onInitialized={(instance: any) => {
                                    setCropper(instance);
                                }}
                                ready={(e: any) => {
                                    let instance = e.currentTarget?.cropper || e.target?.cropper;
                                    if (!instance && cropper) instance = cropper;

                                    if (instance) {
                                        const imgData = instance.getImageData();
                                        if (imgData && imgData.naturalWidth > 0 && imgData.naturalHeight > 0) {
                                            const fitZoom = imgData.width / imgData.naturalWidth;
                                            setZoom(fitZoom);
                                            setInitialZoom(fitZoom);
                                            setIsZoomChanged(false);
                                        }
                                    }
                                }}
                                zoom={(e) => {
                                    const currentZoom = e.detail.ratio;
                                    setZoom(currentZoom);
                                    if (Math.abs(currentZoom - initialZoom) > 0.001) {
                                        setIsZoomChanged(true);
                                    } else {
                                        setIsZoomChanged(false);
                                    }
                                }}
                            />
                            <div className="flex items-center gap-2 flex-1 w-full my-2 sm:my-4">
                                <span className="text-xs sm:text-sm font-medium whitespace-nowrap">Scale</span>
                                <input
                                    type="range"
                                    min={0.01}
                                    max={3}
                                    step={0.01}
                                    value={zoom}
                                    onChange={(e) => handleZoom(parseFloat(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                                <span className="text-xs sm:text-sm w-10 sm:w-12 text-right">{zoom.toFixed(2)}x</span>
                                {isZoomChanged && (
                                    <Button variant="ghost" size="icon" className="h-6 w-6 sm:h-7 sm:w-7 ml-1 flex-shrink-0" onClick={handleResetZoom} title="Reset Zoom">
                                        <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
                                    </Button>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4 mt-2">
                                <Button
                                    onClick={() => {
                                        closeUploadModal(false);
                                    }}
                                    variant="outline"
                                    className="w-full sm:w-auto order-2 sm:order-1"
                                >
                                    Cancel
                                </Button>
                                <LoadingButton
                                    onClick={handleDone}
                                    isLoading={uploading}
                                    className="w-full sm:w-auto order-1 sm:order-2"
                                >
                                    Done
                                </LoadingButton>
                            </div>
                        </div>
                    )}

                    {file && file.type.startsWith('video') && previewUrl && (
                        <div className="w-full h-full flex flex-col gap-y-3 sm:gap-y-4">
                            <video controls width="100%" height="auto" className="rounded-lg">
                                <source src={previewUrl} type={file.type} />
                                Your browser does not support the video tag.
                            </video>
                            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-4">
                                <Button
                                    onClick={() => {
                                        closeUploadModal(false);
                                    }}
                                    variant="outline"
                                    className="w-full sm:w-auto order-2 sm:order-1"
                                >
                                    Cancel
                                </Button>
                                <Button onClick={handleDone} className="w-full sm:w-auto order-1 sm:order-2">Done</Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ProfileUploader;
