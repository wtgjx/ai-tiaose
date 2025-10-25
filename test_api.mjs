import "dotenv/config";

const apiUrl = process.env.BUILT_IN_FORGE_API_URL;
const apiKey = process.env.BUILT_IN_FORGE_API_KEY;

console.log("API URL:", apiUrl);
console.log("API Key:", apiKey?.substring(0, 20) + "...");

const overexposedUrl = "https://storage.manus.space/uploads/overexposed-1761370445933-5k5kw2.jpg";
const referenceUrl = "https://storage.manus.space/uploads/reference-1761370445933-5k5kw2.jpg";

// 测试1: 只传入过曝图片
console.log("\n=== 测试1: 只传入过曝图片 ===");
const payload1 = {
  prompt: "Correct the purple/magenta color cast and overexposure in this cinema photo. Restore natural skin tones and clothing colors. The person should have natural Asian skin tone, dark hair, and dark suit. Keep the cinema environment unchanged.",
  original_images: [
    {
      url: overexposedUrl,
      mime_type: "image/jpeg"
    }
  ]
};

try {
  const response1 = await fetch(`${apiUrl}/images.v1.ImageService/GenerateImage`, {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "connect-protocol-version": "1",
      "authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload1)
  });
  
  console.log("状态码:", response1.status);
  if (response1.ok) {
    const result1 = await response1.json();
    console.log("成功! 图片大小:", result1.image?.b64Json?.length || 0, "字节");
  } else {
    const error = await response1.text();
    console.log("失败:", error);
  }
} catch (error) {
  console.error("错误:", error.message);
}
