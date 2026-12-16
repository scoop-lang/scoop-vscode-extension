# Marketplace 发布

扩展 ID 为 `scoop.scoop-language-support`，由 Marketplace 发布者 `scoop` 管理。版本采用 `major.minor.patch`；VS Code Marketplace 不支持在版本号中使用 SemVer 预发布后缀。

## Trusted Publishing 配置

在 [发布者管理页](https://marketplace.visualstudio.com/manage/publishers/scoop)的 **Trusted Publishing** 中创建以下 GitHub Actions 策略：

| 字段             | 值                                      |
| ---------------- | --------------------------------------- |
| Policy name      | Scoop VS Code releases                  |
| Repository owner | `scoop-lang`                            |
| Repository       | `scoop-vscode-extension`                |
| Workflow         | `publish.yml`                           |
| Environment      | 留空；本工作流不使用 GitHub environment |

Workflow 字段是 `.github/workflows` 中的文件名。策略允许该仓库的此工作流以 `scoop` 发布者身份发布扩展。

[发布工作流](../.github/workflows/publish.yml)使用 Node.js 24 和仓库锁定的 `vsce 4.1.1`。作业具有 `contents: read` 和 `id-token: write` 权限；完成安装、lint、打包和测试后，由 `vsce publish --oidc` 获取 GitHub OIDC token 并兑换 Marketplace 发布凭证。凭证由工具在发布时获取，无需配置 PAT secret。

## 首次连接验证

策略创建后，在 GitHub Actions 中手动运行 **Publish VS Code Extension**，选择 `main`。也可以从仓库根执行：

```sh
gh workflow run publish.yml --ref main
```

工作流使用 `--skip-duplicate`。当前 `0.3.2` 已在 Marketplace 发布，`vsce` 会先完成 OIDC 凭证兑换，再查询版本并输出 `already published. Skipping publish.`，因此可验证连接而无需增加版本。若手动运行所选提交中的版本尚未发布，工作流会发布该版本。

构建产物保存在该次 GitHub Actions 运行的 `scoop-vscode-extension` artifact 中。发布失败时查看最后一步的日志；工作流按同一发布者串行运行，重复运行已发布版本会跳过上传。

## 发布新版本

先在 `main` 准备发布代码和 `CHANGELOG.md`，完成本地相关验证并提交，确保工作区干净。使用 `npm version patch` 更新 `package.json` 和 `package-lock.json`，生成版本提交及对应的 `v<version>` 标签。推送标签会触发发布：

```sh
git switch main
npm version patch
git push origin main --follow-tags
```

标签必须与 `package.json` 的版本一致。工作流验证该关系，随后打包、测试并上传同一份 VSIX。Marketplace 完成自动验证后，用户可从扩展商店安装或更新。

## 手动上传

维护者也可运行 `npm run package`，在 Marketplace 管理页的扩展更新入口上传生成的 VSIX。它与自动发布使用相同的扩展 ID、版本和打包配置。

官方说明：[VS Code 发布文档](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing) · [vsce Trusted Publishing](https://github.com/microsoft/vscode-vsce#trusted-publishing)。
