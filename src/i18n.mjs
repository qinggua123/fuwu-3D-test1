'use strict';

// All user-facing copy for the generated pages, plus the strings the calculator
// script needs at runtime. Add a language here and the build emits a new tree.

export const languages = [
  { code: 'en', htmlLang: 'en', name: 'English', short: 'EN', prefix: '' },
  { code: 'zh', htmlLang: 'zh-CN', name: '中文', short: '中文', prefix: '/zh' },
];

export const ui = {
  en: {
    skip: 'Skip to content',
    navLabel: 'Main navigation',
    nav: {
      profit: 'Profit',
      filament: 'Filament',
      failure: 'Print failures',
      about: 'About',
      privacy: 'Privacy',
      contact: 'Contact',
    },
    footer: 'PrintCost Tools · FDM cost estimates · Inputs stay on your device.',
    fields: {
      currency: 'Currency',
      grams: 'Filament (g)',
      spool: 'Filament price / kg',
      hours: 'Print time (hours)',
      watts: 'Average power (W)',
      kwh: 'Electricity / kWh',
      wear: 'Machine wear / hour',
      labor: 'Labor per delivered item',
      failure: 'Failure rate (%)',
      fee: 'Platform fee (%)',
      fixed: 'Fixed fee per item',
      margin: 'Target net margin (%)',
      price: 'Your selling price (optional)',
    },
    calculator: {
      inputsHeading: 'Print inputs',
      perItemNote: 'All amounts are per item. Currency labels change; amounts are not converted.',
      calculate: 'Calculate',
      reset: 'Reset example',
      resultsHeading: 'Estimate',
      productionCost: 'Production cost',
      suggestedPrice: 'Suggested price',
      material: 'Material',
      electricity: 'Electricity',
      wear: 'Machine wear',
      retry: 'Expected retry cost',
      priceUsed: 'Price used',
      fees: 'Platform fees',
      profit: 'Net profit',
      margin: 'Net margin',
      quote: 'Copy customer quote',
      quoteLabel: 'Customer quote',
      noscript: 'Enable JavaScript to run the calculator.',
      mathHeading: 'How the math works',
      math: [
        '<strong>Attempt cost</strong> = grams ÷ 1,000 × filament price/kg + hours × watts ÷ 1,000 × electricity price/kWh + hours × machine wear/hour.',
        '<strong>Production cost</strong> = attempt cost ÷ (1 − failure probability) + labor. The model charges labor once per delivered item; repeated setup labor is not included.',
        '<strong>Suggested price</strong> = (production cost + fixed platform fee) ÷ (1 − percentage fee − target net margin), rounded up to the currency’s smallest unit. This is a profit margin, not a markup.',
      ],
      details: [
        {
          summary: 'What costs are excluded?',
          body: 'Packaging, shipping, tax, and other overhead are excluded. Your selling fee is a custom input, not an official Etsy rate.',
        },
        {
          summary: 'Why is suggested price blank?',
          body: 'The percentages must total less than 100%. You can still enter a price to see its estimated profit.',
        },
      ],
    },
    pages: {
      home: {
        title: '3D Printing Cost Calculator | PrintCost Tools',
        description:
          'Estimate your cost per successful print, then find a selling price that covers your costs, selling fees and target margin.',
        eyebrow: 'FDM pricing / Browser local',
        h1: '3D Printing Cost Calculator',
        intro:
          'Estimate your cost per successful print, then find a selling price that covers your costs, selling fees and target margin.',
        note: 'A single FDM print, priced from the bottom up.',
      },
      profit: {
        title: '3D Print Profit Calculator | PrintCost Tools',
        description:
          'Enter your selling price and custom fees to see profit and net margin per printed item.',
        eyebrow: 'FDM pricing / Browser local',
        h1: '3D Print Profit Calculator',
        intro:
          'Enter your selling price and custom fees to see profit and net margin per printed item.',
        note: 'Fee and margin percentages are measured against sales revenue.',
      },
      filament: {
        title: 'Filament Cost Calculator | PrintCost Tools',
        description:
          'Convert filament grams and spool price per kilogram into material cost for an FDM print.',
        eyebrow: 'FDM pricing / Browser local',
        h1: 'Filament Cost Calculator',
        intro:
          'Convert filament grams and spool price per kilogram into material cost for an FDM print.',
        note: '150 g at 22 per kg costs 3.30 in your chosen currency.',
      },
      failure: {
        title: '3D Print Failure Cost Calculator | PrintCost Tools',
        description:
          'Estimate the cost of failed FDM prints using a retry model and your own failure rate.',
        eyebrow: 'FDM pricing / Browser local',
        h1: '3D Print Failure Cost Calculator',
        intro:
          'Estimate the cost of failed FDM prints using a retry model and your own failure rate.',
        note: 'The model treats failed attempts as consuming the full attempt cost; it may overestimate failures caught early.',
      },
      about: {
        title: 'About PrintCost Tools | PrintCost Tools',
        description: 'A free browser-local cost estimator for FDM hobbyists and small print shops.',
        eyebrow: 'PrintCost Tools',
        h1: 'About PrintCost Tools',
        content:
          '<p class="intro">PrintCost Tools estimates a single job. It is not an official marketplace partner. Resin, multi-material workflows, taxes, packaging and shipping are not modeled. The tool does not determine what customers will pay.</p>',
      },
      privacy: {
        title: 'Privacy | PrintCost Tools',
        description: 'How PrintCost Tools handles data.',
        eyebrow: 'PrintCost Tools',
        h1: 'Privacy',
        content:
          '<p class="intro">Calculator values are processed on your device. No accounts, cookies, tracking scripts or uploads are built in. Your host or reverse proxy may process ordinary access metadata; do not put sensitive information in URLs. Copying a quote writes only to your clipboard when allowed. This policy should be updated before adding analytics.</p>',
      },
      contact: {
        title: 'Contact | PrintCost Tools',
        description: 'How to share feedback about PrintCost Tools.',
        eyebrow: 'PrintCost Tools',
        h1: 'Contact',
        content:
          '<p class="intro">A public contact channel is not configured in this package. The site operator can add a verified support address here before publication. Please do not include customer details, credentials or private job files.</p>',
        email:
          '<p class="intro">Send feedback, corrections or questions to <a href="mailto:{email}">{email}</a>. Please do not include customer details, credentials or private job files.</p>',
      },
    },
    notFound: {
      title: 'Page not found | PrintCost Tools',
      description: 'The requested page does not exist on PrintCost Tools.',
      h1: 'Page not found',
      intro: 'This address does not exist. Return to the calculator to price a print.',
      back: 'Back to the calculator',
    },
    client: {
      locale: 'en',
      errorRange: '{label}: enter a number from {min} to {max}.',
      errorCurrency: 'Choose a supported currency.',
      impossible:
        'A target price is impossible when the percentage fee plus target margin is 100% or more. Reduce either percentage; you can still evaluate a custom selling price.',
      warning:
        'Your percentage fee and target margin leave less than 5% of revenue to cover costs. The suggested price is mathematically correct but likely unrealistic; check both percentages.',
      liveCost: 'Production cost {cost}.',
      liveNoPrice: 'No suggested price.',
      livePrice: 'Suggested price {price}.',
      liveCheck: 'Check the highlighted input.',
      quoteHeader: '3D printing quotation',
      quoteItem: '1 printed item: {price}',
      quoteNote: 'This estimate excludes packaging, shipping and taxes unless agreed separately.',
      copied: 'Quote copied.',
      selectCopy: 'Select and copy the quote below.',
    },
  },

  zh: {
    skip: '跳到主要内容',
    navLabel: '主导航',
    nav: {
      profit: '利润',
      filament: '耗材',
      failure: '打印失败',
      about: '关于',
      privacy: '隐私',
      contact: '联系',
    },
    footer: 'PrintCost Tools · FDM 成本估算 · 输入只留在你的设备上。',
    fields: {
      currency: '货币',
      grams: '耗材 (g)',
      spool: '耗材价格 / kg',
      hours: '打印时长（小时）',
      watts: '平均功率 (W)',
      kwh: '电价 / kWh',
      wear: '机器损耗 / 小时',
      labor: '单件人工',
      failure: '失败率 (%)',
      fee: '平台费率 (%)',
      fixed: '固定费用 / 件',
      margin: '目标净利率 (%)',
      price: '你的售价（可选）',
    },
    calculator: {
      inputsHeading: '打印参数',
      perItemNote: '所有金额均按单件计算。切换货币只改单位，不做汇率换算。',
      calculate: '计算',
      reset: '恢复示例',
      resultsHeading: '估算结果',
      productionCost: '生产成本',
      suggestedPrice: '建议售价',
      material: '材料',
      electricity: '电费',
      wear: '机器损耗',
      retry: '预期重试成本',
      priceUsed: '采用的售价',
      fees: '平台费用',
      profit: '净利润',
      margin: '净利率',
      quote: '复制客户报价',
      quoteLabel: '客户报价',
      noscript: '请启用 JavaScript 以运行计算器。',
      mathHeading: '计算方式',
      math: [
        '<strong>单次尝试成本</strong> = 克重 ÷ 1,000 × 每公斤耗材价 + 小时 × 瓦数 ÷ 1,000 × 每 kWh 电价 + 小时 × 每小时机器损耗。',
        '<strong>生产成本</strong> = 单次尝试成本 ÷ (1 − 失败概率) + 人工。模型对每件成品只计一次人工，不含重复装调人工。',
        '<strong>建议售价</strong> = （生产成本 + 固定平台费）÷ (1 − 平台费率 − 目标净利率)，向上取整到该货币的最小单位。这是净利率，不是加价率。',
      ],
      details: [
        {
          summary: '哪些成本没有计入？',
          body: '包装、运费、税费及其他间接成本未计入。平台费率由你自定义，不代表 Etsy 官方费率。',
        },
        {
          summary: '为什么建议售价是空的？',
          body: '两个百分比之和必须小于 100%。你仍可输入售价查看估算利润。',
        },
      ],
    },
    pages: {
      home: {
        title: '3D 打印成本计算器 | PrintCost Tools',
        description: '估算单件成品成本，并算出覆盖成本、平台费用与目标净利润率的建议售价。',
        eyebrow: 'FDM 定价 / 浏览器本地计算',
        h1: '3D 打印成本计算器',
        intro: '估算单件成品成本，并算出覆盖成本、平台费用与目标净利润率的建议售价。',
        note: '单个 FDM 打印件，自下而上逐项计价。',
      },
      profit: {
        title: '3D 打印利润计算器 | PrintCost Tools',
        description: '输入售价与自定义费用，查看每件打印品的净利润与净利率。',
        eyebrow: 'FDM 定价 / 浏览器本地计算',
        h1: '3D 打印利润计算器',
        intro: '输入售价与自定义费用，查看每件打印品的净利润与净利率。',
        note: '费率与净利率均按销售额计算。',
      },
      filament: {
        title: '耗材成本计算器 | PrintCost Tools',
        description: '把耗材克重与每公斤卷价换算成单件 FDM 打印的材料成本。',
        eyebrow: 'FDM 定价 / 浏览器本地计算',
        h1: '耗材成本计算器',
        intro: '把耗材克重与每公斤卷价换算成单件 FDM 打印的材料成本。',
        note: '150 g、每公斤 22 时，材料成本为 3.30（按所选货币单位）。',
      },
      failure: {
        title: '3D 打印失败成本计算器 | PrintCost Tools',
        description: '用重试模型和你自己的失败率，估算 FDM 打印失败带来的成本。',
        eyebrow: 'FDM 定价 / 浏览器本地计算',
        h1: '3D 打印失败成本计算器',
        intro: '用重试模型和你自己的失败率，估算 FDM 打印失败带来的成本。',
        note: '模型按一次完整尝试成本计算失败件，可能高估早期发现并中止的失败。',
      },
      about: {
        title: '关于 PrintCost Tools | PrintCost Tools',
        description: '面向 FDM 爱好者与小工作室的免费浏览器本地成本估算工具。',
        eyebrow: 'PrintCost Tools',
        h1: '关于 PrintCost Tools',
        content:
          '<p class="intro">PrintCost Tools 只估算单件订单，不是任何平台的官方合作方。不建模树脂、多材料工艺、税费、包装和运费。工具不能决定客户愿意付多少钱。</p>',
      },
      privacy: {
        title: '隐私 | PrintCost Tools',
        description: 'PrintCost Tools 如何处理数据。',
        eyebrow: 'PrintCost Tools',
        h1: '隐私',
        content:
          '<p class="intro">计算数值在你的设备上处理。内置功能不包含账号、Cookie、跟踪脚本或上传。主机或反向代理可能记录常规访问元数据；请不要把敏感信息放进 URL。仅在浏览器允许时，复制报价会写入剪贴板。若将来加入统计，需先更新本政策。</p>',
      },
      contact: {
        title: '联系 | PrintCost Tools',
        description: '如何反馈 PrintCost Tools 的问题。',
        eyebrow: 'PrintCost Tools',
        h1: '联系',
        content:
          '<p class="intro">本安装包未配置公开联系渠道。站点运营者可在发布前补充经过核验的支持地址。请勿发送客户资料、凭据或私有模型文件。</p>',
        email:
          '<p class="intro">反馈、纠错或提问请发送到 <a href="mailto:{email}">{email}</a>。请勿发送客户资料、凭据或私有模型文件。</p>',
      },
    },
    notFound: {
      title: '页面不存在 | PrintCost Tools',
      description: 'PrintCost Tools 上不存在该页面。',
      h1: '页面不存在',
      intro: '该地址不存在。请返回计算器为打印件定价。',
      back: '返回计算器',
    },
    client: {
      locale: 'zh-CN',
      errorRange: '{label}：请输入 {min} 到 {max} 之间的数字。',
      errorCurrency: '请选择支持的货币。',
      impossible:
        '平台费率与目标净利率合计达到或超过 100% 时无法给出建议售价。请降低其中一项；你仍可输入售价进行评估。',
      warning:
        '平台费率与目标净利率合计后，可用于覆盖成本的比例不足 5%。建议售价在数学上成立，但很可能不现实，请复核这两项。',
      liveCost: '生产成本 {cost}。',
      liveNoPrice: '暂无建议售价。',
      livePrice: '建议售价 {price}。',
      liveCheck: '请检查高亮的输入项。',
      quoteHeader: '3D 打印报价',
      quoteItem: '1 件成品：{price}',
      quoteNote: '本报价不含包装、运费和税费，除非另行约定。',
      copied: '已复制报价。',
      selectCopy: '请选择并复制下方报价。',
    },
  },
};
