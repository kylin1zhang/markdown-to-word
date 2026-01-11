import React, { useState, useEffect, useRef } from 'react';
import { Download, FileText, Palette, Copy, Check, Languages, Sparkles } from 'lucide-react';

// 为了在浏览器环境中直接运行，我们通过CDN加载marked库
// 在实际生产环境中，你应该使用 npm install marked
const loadScript = (src) => {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(window.marked);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const App = () => {
  const [markdown, setMarkdown] = useState(`# 项目进度报告

这是一个Markdown转Word的测试文档。主要的痛点在于**表格**的格式在转换时经常丢失。

请看下面的表格，并在右侧选择不同的主题来测试导出效果。

## 开发计划表

| 阶段 | 任务名称 | 负责人 | 状态 | 备注 |
| :--- | :--- | :--- | :--- | :--- |
| P1 | 需求分析 | 张三 | ✅ 完成 | 包含了所有的业务场景 |
| P1 | UI 设计 | 李四 | ✅ 完成 | 风格确认为简约蓝 |
| P2 | 前端开发 | 王五 | 🚧 进行中 | 已完成 80% |
| P2 | 后端接口 | 赵六 | ⏳ 等待 | 等待数据库设计 |
| P3 | 最终测试 | 全员 | ❌ 未开始 | 预计下周一开始 |

## 预算明细

| 项目 | 单价 (元) | 数量 | 总价 |
| :--- | :---: | :---: | :---: |
| 服务器 | 2000 | 2 | 4000 |
| 域名 | 100 | 1 | 100 |
| **总计** | | | **4100** |
`);

  const [parsedHtml, setParsedHtml] = useState('');
  const [currentTheme, setCurrentTheme] = useState('corporate');
  const [isCopied, setIsCopied] = useState(false);
  const [language, setLanguage] = useState('zh'); // 'zh' or 'en'
  const previewRef = useRef(null);

  // 多语言配置
  const i18n = {
    zh: {
      title: "Markdown To Word 转换器",
      subtitle: "完美保留表格样式的导出工具",
      editorTitle: "Markdown 输入",
      editorHint: "支持标准表格语法",
      editorPlaceholder: "在此输入或粘贴您的 Markdown 内容...",
      previewTitle: "Word 样式预览",
      copyBtn: "复制",
      copied: "已复制",
      exportBtn: "导出 Word",
      switchLang: "Switch to English",
      themes: {
        simple: "标准黑白",
        corporate: "商务蓝",
        modern: "现代绿",
        minimal: "极简风格"
      }
    },
    en: {
      title: "Markdown To Word Converter",
      subtitle: "Perfect table styling preservation tool",
      editorTitle: "Markdown Input",
      editorHint: "Supports standard table syntax",
      editorPlaceholder: "Enter or paste your Markdown content here...",
      previewTitle: "Word Style Preview",
      copyBtn: "Copy",
      copied: "Copied",
      exportBtn: "Export Word",
      switchLang: "切换到中文",
      themes: {
        simple: "Standard B&W",
        corporate: "Corporate Blue",
        modern: "Modern Green",
        minimal: "Minimal Style"
      }
    }
  };

  const t = i18n[language]; // 当前语言的翻译对象

  // 初始化加载 marked 库
  useEffect(() => {
    loadScript('https://cdn.jsdelivr.net/npm/marked/marked.min.js')
      .then((marked) => {
        // 配置 marked 以支持表格
        marked.setOptions({
          gfm: true,
          breaks: true
        });
        const html = marked.parse(markdown);
        setParsedHtml(html);
      })
      .catch((err) => console.error('Failed to load marked:', err));
  }, []);

  // 当 markdown 输入变化时重新解析
  useEffect(() => {
    if (window.marked) {
      setParsedHtml(window.marked.parse(markdown));
    }
  }, [markdown]);

  // 定义针对 Word 优化的 CSS 样式
  // Word 对 CSS 的支持有限，必须使用具体的 border 属性，尽量避免简写
  const themes = {
    simple: {
      name: "标准黑白",
      icon: "⬜",
      css: `
        table { border-collapse: collapse; width: 100%; margin-bottom: 1.5em; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        th, td { border: 1px solid #333333; padding: 10px 12px; text-align: left; }
        th { background-color: #f5f5f5; font-weight: bold; color: #333; }
        tr:nth-child(even) { background-color: #fafafa; }
      `
    },
    corporate: {
      name: "商务蓝",
      icon: "💼",
      css: `
        table { border-collapse: collapse; width: 100%; margin-bottom: 1.5em; border: 2px solid #1e3a8a; box-shadow: 0 2px 4px rgba(30,58,138,0.1); }
        th, td { border: 1px solid #cbd5e1; padding: 12px 16px; text-align: left; }
        th { background-color: #1e40af; color: #ffffff; font-weight: bold; border-bottom: 2px solid #1e3a8a; }
        tr:nth-child(even) { background-color: #f1f5f9; }
        tr:hover { background-color: #e0e7ff; }
      `
    },
    modern: {
      name: "现代绿",
      icon: "🌿",
      css: `
        table { border-collapse: collapse; width: 100%; margin-bottom: 1.5em; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(16,185,129,0.15); }
        th, td { padding: 14px 18px; border-bottom: 1px solid #d1d5db; text-align: left; }
        th { background-color: #10b981; color: white; font-weight: bold; border-bottom: 3px solid #059669; }
        tr:nth-child(even) { background-color: #f0fdf4; }
        tr:hover { background-color: #dcfce7; }
        td { border-right: 1px solid #f3f4f6; border-left: 1px solid #f3f4f6; }
      `
    },
    minimal: {
      name: "极简风格",
      icon: "✨",
      css: `
        table { border-collapse: collapse; width: 100%; margin-bottom: 1.5em; }
        th { text-align: left; border-top: 2px solid #374151; border-bottom: 2px solid #374151; padding: 10px 8px; font-weight: bold; color: #1f2937; }
        td { border-bottom: 1px solid #e5e7eb; padding: 10px 8px; }
        tr:last-child td { border-bottom: 2px solid #374151; }
        tr:hover { background-color: #f9fafb; }
      `
    }
  };

  // 生成通用的文档样式
  const getBaseStyles = () => `
    body { font-family: 'Calibri', 'Microsoft YaHei', 'Arial', sans-serif; line-height: 1.8; color: #1f2937; }
    h1 { font-size: 28pt; color: #111827; border-bottom: 3px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 20px; font-weight: 700; }
    h2 { font-size: 20pt; color: #374151; margin-top: 24px; margin-bottom: 12px; border-left: 5px solid ${currentTheme === 'corporate' ? '#1e40af' : currentTheme === 'modern' ? '#10b981' : '#4b5563'}; padding-left: 12px; font-weight: 600; }
    h3 { font-size: 16pt; color: #4b5563; margin-top: 16px; margin-bottom: 8px; font-weight: 600; }
    p { margin-bottom: 12px; line-height: 1.8; }
    strong { color: #111827; font-weight: 600; }
    code { background-color: #f1f5f9; padding: 3px 6px; border-radius: 4px; font-family: 'Consolas', 'Monaco', monospace; color: #dc2626; font-size: 0.9em; }
    pre { background-color: #1e293b; color: #f8fafc; padding: 16px; border-radius: 6px; overflow-x: auto; line-height: 1.6; }
    blockquote { border-left: 4px solid #d1d5db; margin: 16px 0; padding-left: 16px; color: #6b7280; font-style: italic; }
    ${themes[currentTheme].css}
  `;

  // 导出功能
  const exportToWord = () => {
    // 构建一个完整的 HTML 文档结构，加上 Word 所需的命名空间
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Export Document</title>
        <style>
          ${getBaseStyles()}
        </style>
      </head>
      <body>
        ${parsedHtml}
      </body>
      </html>
    `;

    // 使用 Blob 创建文件
    // 虽然 MIME 是 msword，但现代 Word 打开它会非常完美地渲染 HTML/CSS
    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword'
    });

    // 触发下载
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Document_${new Date().toLocaleDateString().replace(/\//g, '-')}.doc`; // 使用 .doc 兼容性最好，Word会自动识别 HTML 内容
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = () => {
    const previewElement = previewRef.current;
    if (!previewElement) return;

    const range = document.createRange();
    range.selectNode(previewElement);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    
    try {
      document.execCommand('copy');
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
    
    window.getSelection().removeAllRanges();
  };

  // 切换语言
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'zh' ? 'en' : 'zh');
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 text-slate-800">
      {/* 顶部导航栏 */}
      <header className="bg-white/95 backdrop-blur-sm px-8 py-4 flex-shrink-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-[2000px] mx-auto">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-[52px] h-[52px] bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[14px] flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-[24px] font-bold leading-[1.1] tracking-tight mb-0.5">
                <span className="text-gray-900">Markdown</span>
                <span className="text-gray-400 font-medium text-[18px] mx-1.5">to</span>
                <span className="text-indigo-600">Word</span>
              </h1>
              <p className="text-[13px] text-gray-500 leading-none tracking-normal">
                {t.subtitle}
              </p>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {/* Theme Selector */}
            <div className="flex items-center gap-2 bg-gray-50/80 backdrop-blur-sm px-2 py-1.5 rounded-xl border border-gray-200">
              {Object.keys(themes).map(key => (
                <button
                  key={key}
                  onClick={() => setCurrentTheme(key)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
                    currentTheme === key 
                      ? 'bg-white text-blue-600 shadow-md scale-105 ring-2 ring-blue-500/20' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/70'
                  }`}
                  title={t.themes[key]}
                >
                  <span className="text-sm">{themes[key].icon}</span>
                  <span>{t.themes[key]}</span>
                </button>
              ))}
            </div>

            {/* Language Toggle Button */}
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-4 py-2 text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg font-medium"
              title={t.switchLang}
            >
              <Languages className="w-4 h-4" />
              <span className="text-sm font-semibold">{language === 'zh' ? 'EN' : '中'}</span>
            </button>

            {/* Copy Button */}
            <button 
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" />
                  <span className="text-green-600">{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{t.copyBtn}</span>
                </>
              )}
            </button>

            {/* Export Button */}
            <button 
              onClick={exportToWord}
              className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-200 font-medium"
            >
              <Download className="w-4 h-4" />
              <span>{t.exportBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 主体内容区 */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4 max-w-[2000px] mx-auto w-full">
        {/* 左侧：编辑器 */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200/50">
          <div className="px-5 py-3 bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200 flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              {t.editorTitle}
            </span>
            <span className="text-xs text-blue-600 bg-blue-100 px-3 py-1 rounded-full font-medium">
              {t.editorHint}
            </span>
          </div>
          <textarea
            className="flex-1 w-full p-6 resize-none focus:outline-none font-mono text-sm leading-relaxed text-gray-700 bg-white placeholder:text-gray-400"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder={t.editorPlaceholder}
          />
        </div>

        {/* 右侧：预览 */}
        <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-lg overflow-hidden border border-gray-200/50">
          <div className="px-5 py-3 bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200 flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              {t.previewTitle}
            </span>
            <span className="text-xs text-gray-600 bg-gray-100 px-3 py-1 rounded-full font-medium">
              {t.themes[currentTheme]}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-8 flex justify-center">
            {/* 模拟 A4 纸张效果 */}
            <div 
              ref={previewRef}
              className="bg-white shadow-2xl w-full max-w-[210mm] min-h-[297mm] p-[25mm] mx-auto box-border rounded-lg"
            >
              <style dangerouslySetInnerHTML={{ __html: getBaseStyles() }} />
              <div 
                className="markdown-body"
                dangerouslySetInnerHTML={{ __html: parsedHtml }} 
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

