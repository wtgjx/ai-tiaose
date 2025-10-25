/**
 * 图像创作服务
 * 
 * 使用Doubao-Seedream-4.0图像创作服务进行色彩校正
 */
// 不再需要storage模块导入，因为我们直接使用Base64发送图片

export type DoubaoImageOptions = {
  prompt: string;
  images: string[]; // 图片URL数组
  model?: string;
  size?: "1K" | "2K" | "4K";
};

export type DoubaoImageResponse = {
  url: string;
};

async function downloadImageAsBase64(url: string): Promise<string> {
  // 处理相对路径，转换为完整URL
  const fullUrl = url.startsWith('http') ? url : `http://localhost:3000${url}`;
  console.log(`[Doubao-Seedream-4.0] Downloading image: ${fullUrl}`);
  
  try {
    const response = await fetch(fullUrl);
    if (!response.ok) {
      throw new Error(`Failed to download image from ${fullUrl}`);
    }
    
    // 使用更高效的方式将图片转换为Base64，避免栈溢出
    const buffer = await response.arrayBuffer();
    // 使用Buffer.from()代替String.fromCharCode(...uint8Array)来避免栈溢出
    const base64String = Buffer.from(buffer).toString('base64');
    
    // 获取图片MIME类型
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    
    console.log(`[Doubao-Seedream-4.0] Successfully converted image to base64`);
    return `data:${contentType};base64,${base64String}`;
  } catch (error) {
    console.error(`[Doubao-Seedream-4.0] Error in downloadImageAsBase64:`, error);
    throw new Error(`Failed to process image: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function generateImageWithDoubao(
  options: DoubaoImageOptions
): Promise<DoubaoImageResponse> {
  const apiKey = process.env.ARK_API_KEY;
  
  // 检查API密钥是否配置
  if (!apiKey) {
    throw new Error("ARK_API_KEY is not configured");
  }

  console.log('[Doubao-Seedream-4.0] Processing request with real API call');
  
  // 使用Doubao-Seedream-4.0 API端点
  const apiUrl = "https://ark.cn-beijing.volces.com/api/v3/images/generations";
  
  console.log(`[Doubao-Seedream-4.0] Processing request with ${options.images.length} images`);
  
  // 下载图片并转换为Base64，这样可以直接在请求体中发送给API
  const base64Images = await Promise.all(
    options.images.map((url) => downloadImageAsBase64(url))
  );
  
  console.log(`[Doubao-Seedream-4.0] Successfully prepared ${base64Images.length} images in base64 format`);
  
  const requestBody = {
    model: options.model || "ep-20251024154140-z6mr6",
    prompt: options.prompt,
    image: base64Images,
    sequential_image_generation: "disabled",
    response_format: "url",
    size: options.size || "2K",
    stream: false,
    watermark: true,
  };
  
  console.log(`[Doubao-Seedream-4.0] Request body:`, JSON.stringify(requestBody, null, 2));

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Doubao-Seedream-4.0 image generation failed (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
    );
  }

  const result = await response.json() as {
    data: Array<{
      url: string;
      b64_json?: string;
    }>;
  };

  if (!result.data || result.data.length === 0) {
    throw new Error("No image generated from Doubao-Seedream-4.0 API");
  }

  console.log(`[Doubao-Seedream-4.0] Successfully generated image: ${result.data[0].url}`);

  // 返回第一张生成的图片（即第一张图片的校正结果）
  return {
    url: result.data[0].url,
  };
}

