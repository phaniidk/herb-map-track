import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, QrCode } from 'lucide-react';
import { toast } from 'sonner';

interface QRGeneratorProps {
  data: string;
  title?: string;
  description?: string;
  size?: number;
}

export const QRGenerator: React.FC<QRGeneratorProps> = ({
  data,
  title = "Product QR Code",
  description = "Scan to view provenance information",
  size = 200
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && data) {
      QRCode.toCanvas(canvasRef.current, data, {
        width: size,
        margin: 2,
        color: {
          dark: '#166534', // nature-primary color
          light: '#FFFFFF'
        }
      }).catch((error) => {
        console.error('Error generating QR code:', error);
        toast.error('Failed to generate QR code');
      });
    }
  }, [data, size]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `qr-code-${Date.now()}.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
      toast.success('QR code downloaded!');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-nature-primary" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <div className="flex justify-center mb-4">
          <canvas 
            ref={canvasRef}
            className="border border-border rounded-lg shadow-soft"
          />
        </div>
        <Button onClick={handleDownload} variant="nature" size="sm">
          <Download className="h-4 w-4" />
          Download QR Code
        </Button>
      </CardContent>
    </Card>
  );
};