import fetch from 'node-fetch';

const ARK_API_KEY = process.env.ARK_API_KEY || "7a179332-b20f-4a32-a8b8-1e743b62a1b5";

// 使用公开可访问的测试图片URL
const testImages = [
  "https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_imagesToimage_1.png",
  "https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_imagesToimage_2.png"
];

const requestBody = {
  model: "ep-20251024154140-z6mr6",
  prompt: "将图1的服装换为图2的服装",
  image: testImages,
  sequential_image_generation: "disabled",
  response_format: "url",
  size: "2K",
  stream: false,
  watermark: true,
};

console.log("Testing Volcengine API...");
console.log("Request body:", JSON.stringify(requestBody, null, 2));

try {
  const response = await fetch("https://ark.cn-beijing.volces.com/api/v3/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${ARK_API_KEY}`,
    },
    body: JSON.stringify(requestBody),
  });

  console.log("Response status:", response.status);
  const result = await response.json();
  console.log("Response:", JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Error:", error);
}
