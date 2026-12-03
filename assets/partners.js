/* 追梦AI 官网 · 合作伙伴列表数据源
   新增伙伴：在数组末尾追加一条，字段含义见 README「合作伙伴数据源」。
   status 为 'hidden' 时不在前台展示；sort 越小越靠前。 */
window.PARTNERS = [
  {
    id: 'openseer',
    name: 'OpenSeer',
    logo: 'assets/partners/qyai-logo.png',
    url: 'https://qyai.org',
    description: '企业级 AI 接口聚合网关',
    sort: 1,
    status: 'active'
  },
  {
    id: 'bit',
    name: '北京理工大学',
    logo: 'assets/partners/bit-logo.png',
    url: 'https://www.bit.edu.cn',
    description: 'Beijing Institute of Technology',
    sort: 2,
    status: 'active'
  },
  {
    id: 'pku',
    name: '北京大学',
    logo: 'assets/partners/pku-logo.png',
    url: 'https://www.pku.edu.cn',
    description: 'Peking University',
    sort: 3,
    status: 'active'
  }
];
