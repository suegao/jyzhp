import { expect, test, type Page } from "@playwright/test";

function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}@example.com`;
}

async function registerFromHud(page: Page, email: string) {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "浪矢解忧杂货铺" })).toBeVisible();
  await page.getByRole("button", { name: "登录 / 注册" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "注册" }).click();
  await dialog.getByLabel("邮箱").fill(email);
  await dialog.getByLabel("密码").fill("password123");
  await dialog.getByRole("button", { name: "点亮一盏灯" }).click();
  await expect(dialog).toBeHidden({ timeout: 15_000 });
}

async function openDock(page: Page, name: string) {
  await page.getByRole("navigation", { name: "小镇地标导航" }).getByRole("button", { name: new RegExp(name) }).click();
}

test("两个账号完成投信、回信、牛奶箱感谢卡与回音壁", async ({ browser }) => {
  const suffix = Date.now();
  const penName = `测试笔名${suffix % 10000}`;
  const letterContent = `毕业第三年，我还在寻找自己的方向。第${suffix}封测试信。`;
  const replyContent = "谢谢你把心事写下来。慢一点也没关系，你已经在认真生活了。";
  const thanksContent = "读完心里平静了很多，谢谢你。";

  const authorContext = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const authorPage = await authorContext.newPage();
  await registerFromHud(authorPage, uniqueEmail("author"));
  await openDock(authorPage, "投信");

  const postDialog = authorPage.getByRole("dialog");
  await postDialog.getByPlaceholder("如：鱼店音乐人").fill(penName);
  await postDialog
    .getByPlaceholder("夜深了，把你的迷茫、遗憾或藏在心底的话，慢慢写下来吧……")
    .fill(letterContent);
  await postDialog.getByRole("button", { name: "匿名公开" }).click();
  await postDialog.getByRole("checkbox", { name: /6 小时内没有真人回信时/ }).uncheck();
  await postDialog.getByRole("button", { name: /折好封缄/ }).click();
  await expect(postDialog.getByText("信件已投入卷帘门")).toBeVisible({ timeout: 15_000 });
  await postDialog.getByRole("button", { name: "回到小镇" }).click();
  await expect(postDialog).toBeHidden();

  const helperContext = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const helperPage = await helperContext.newPage();
  await registerFromHud(helperPage, uniqueEmail("helper"));
  await openDock(helperPage, "值班");

  const backdoor = helperPage.getByRole("dialog");
  await backdoor.getByRole("button", { name: "推开木门 · 步入书桌" }).click();
  await backdoor.getByRole("button", { name: "随机抽一封未拆封的信" }).click();
  await expect(backdoor.getByRole("button", { name: "拆开来信" })).toBeVisible({ timeout: 15_000 });

  for (let attempt = 0; attempt < 15; attempt += 1) {
    if (await backdoor.getByText(`来自「${penName}」`).isVisible().catch(() => false)) {
      break;
    }
    await backdoor.getByRole("button", { name: "换一封来信" }).click();
    await expect(backdoor.getByRole("button", { name: "拆开来信" })).toBeVisible({ timeout: 15_000 });
  }
  await expect(backdoor.getByText(`来自「${penName}」`)).toBeVisible({ timeout: 15_000 });
  await backdoor.getByRole("button", { name: "拆开来信" }).click();
  await expect(backdoor.getByText(letterContent)).toBeVisible();
  await backdoor
    .getByPlaceholder("请用真诚、温柔的文字回复这封来信（不少于 10 字）……")
    .fill(replyContent);
  await backdoor.getByRole("button", { name: "封缄回信" }).click();
  await expect(helperPage.getByText("回信已投回时光隧道，谢谢你的温柔。")).toBeVisible({ timeout: 15_000 });
  await helperContext.close();

  await openDock(authorPage, "取信");
  const milkbox = authorPage.getByRole("dialog");
  await expect(milkbox.getByText(letterContent)).toBeVisible({ timeout: 15_000 });
  await milkbox.getByRole("button", { name: "掀开牛奶箱盖 · 取出回信" }).click();
  await expect(milkbox.getByText(replyContent)).toBeVisible({ timeout: 15_000 });
  await milkbox.getByRole("button", { name: "留下一张感谢卡" }).click();

  const thanksDialog = authorPage.getByRole("dialog").last();
  await thanksDialog.getByRole("textbox").fill(thanksContent);
  await thanksDialog.getByRole("button", { name: "盖上「已解忧」方印" }).click();
  await expect(milkbox.getByText("你的感谢卡")).toBeVisible({ timeout: 15_000 });

  await milkbox.getByRole("button", { name: "关闭" }).click();
  await expect(milkbox).toBeHidden();

  await openDock(authorPage, "回音");
  const echo = authorPage.getByRole("dialog");
  await expect(echo.getByRole("heading", { name: /丸光园回音壁/ })).toBeVisible();
  await expect(echo.getByText(penName)).toBeVisible({ timeout: 15_000 });
  await expect(echo.getByText(letterContent)).toBeVisible();
  await expect(echo.getByText(replyContent)).toBeVisible();

  await authorContext.close();
});

test("危机词会在提交前唤起援助弹窗", async ({ page }) => {
  await registerFromHud(page, uniqueEmail("crisis"));
  await openDock(page, "投信");
  const dialog = page.getByRole("dialog");
  await dialog
    .getByPlaceholder("夜深了，把你的迷茫、遗憾或藏在心底的话，慢慢写下来吧……")
    .fill("我最近真的不想活了，觉得很累。");
  await expect(dialog.getByText(/此刻你一定承受着很沉重的痛苦/)).toBeVisible();
  await dialog.getByRole("button", { name: /折好封缄/ }).click();
  await expect(page.getByRole("heading", { name: /请别独自扛着/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /12356/ })).toBeVisible();
});

test("移动端场景不产生横向滚动", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "浪矢解忧杂货铺" })).toBeVisible();
  await page.getByRole("navigation", { name: "小镇地标导航" }).getByRole("button", { name: /回音/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
