import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { generateImageWithDoubao } from "./doubao";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  colorist: router({
    correctColor: protectedProcedure
      .input(
        z.object({
          overexposedImageUrl: z.string(), // 接受相对路径
          referenceImageUrl: z.string(),   // 接受相对路径
        })
      )
      .mutation(async ({ input }) => {
        try {
          console.log("[ColorCorrection] Starting color correction");
          console.log("[ColorCorrection] Overexposed image URL:", input.overexposedImageUrl);
          console.log("[ColorCorrection] Reference image URL:", input.referenceImageUrl);

          // 使用Doubao-Seedream-4.0图像创作服务进行色彩校正
          const prompt = "将第一张图片的人物色彩和曝光校正为第二张图片的人物色彩和曝光。第一张图片的人物有严重的紫色/粉色偏色，需要校正为第二张图片中的自然肤色、发色和服装颜色。保持第一张图片的原始构图和电影院背景不变，只修改人物的色彩。";

          const result = await generateImageWithDoubao({
            prompt,
            images: [
              input.overexposedImageUrl, // 第一张图片：需要校正的图片
              input.referenceImageUrl,   // 第二张图片：参考图片
            ],
            size: "2K",
          });

          console.log("[ColorCorrection] Success! Result URL:", result.url);

          return {
            resultUrl: result.url,
          };
        } catch (error) {
          console.error("[ColorCorrection] Error:", error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
