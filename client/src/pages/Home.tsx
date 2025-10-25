import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Upload, Wand2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [overexposedImage, setOverexposedImage] = useState<File | null>(null);
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [overexposedPreview, setOverexposedPreview] = useState<string | null>(null);
  const [referencePreview, setReferencePreview] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const colorCorrection = trpc.colorist.correctColor.useMutation({
    onSuccess: (data: { resultUrl?: string }) => {
      setResultImage(data.resultUrl || null);
      toast.success("色彩校正完成！");
    },
    onError: (error: { message: string }) => {
      toast.error(`处理失败: ${error.message}`);
    },
  });

  const handleOverexposedImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOverexposedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOverexposedPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferenceImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReferenceImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferencePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!overexposedImage || !referenceImage) {
      toast.error("请上传两张图片");
      return;
    }

    // 开发环境跳过登录检查
    if (!isAuthenticated && process.env.NODE_ENV !== 'development') {
      toast.error("请先登录");
      return;
    }

    const formData = new FormData();
    formData.append("overexposedImage", overexposedImage);
    formData.append("referenceImage", referenceImage);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("图片上传失败");
      }

      const { overexposedUrl, referenceUrl } = await response.json();

      colorCorrection.mutate({
        overexposedImageUrl: overexposedUrl,
        referenceImageUrl: referenceUrl,
      });
    } catch (error) {
      toast.error("图片上传失败");
    }
  };

  const handleReset = () => {
    setOverexposedImage(null);
    setReferenceImage(null);
    setOverexposedPreview(null);
    setReferencePreview(null);
    setResultImage(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {APP_TITLE}
            </CardTitle>
            <CardDescription className="text-base mt-2">
              AI驱动的智能调色工具，让您的照片色彩更准确
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="lg">
              <a href={getLoginUrl()}>登录开始使用</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="container py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            {APP_TITLE}
          </h1>
          <p className="text-muted-foreground text-lg">
            上传过曝图片和参考图片，AI将自动校正色彩和曝光
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                过曝图片（需要校正）
              </CardTitle>
              <CardDescription>上传需要调整色彩和曝光的图片</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleOverexposedImageChange}
                  className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                />
                {overexposedPreview && (
                  <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-purple-200">
                    <img
                      src={overexposedPreview}
                      alt="过曝图片预览"
                      className="w-full h-full object-contain bg-gray-50"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                参考图片（正确色彩）
              </CardTitle>
              <CardDescription>上传色彩正确的参考图片</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReferenceImageChange}
                  className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {referencePreview && (
                  <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-blue-200">
                    <img
                      src={referencePreview}
                      alt="参考图片预览"
                      className="w-full h-full object-contain bg-gray-50"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <Button
            onClick={handleSubmit}
            disabled={!overexposedImage || !referenceImage || colorCorrection.isPending}
            size="lg"
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
          >
            {colorCorrection.isPending ? (
              <>
                <Wand2 className="w-5 h-5 mr-2 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5 mr-2" />
                开始校正
              </>
            )}
          </Button>
          <Button onClick={handleReset} variant="outline" size="lg">
            重置
          </Button>
        </div>

        {resultImage && (
          <Card className="border-2 border-green-200">
            <CardHeader>
              <CardTitle className="text-center text-2xl">校正结果</CardTitle>
              <CardDescription className="text-center">
                色彩和曝光已根据参考图片进行校正
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative rounded-lg overflow-hidden">
                <img
                  src={resultImage}
                  alt="校正结果"
                  className="w-full h-auto object-contain bg-gray-50"
                />
              </div>
              <div className="mt-4 flex justify-center">
                <Button asChild variant="outline">
                  <a href={resultImage} download="corrected-image.png">
                    下载结果
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

