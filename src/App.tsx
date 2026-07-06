import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import { db, collection, addDoc, serverTimestamp, getDocs, orderBy, query } from './firebase';
import { 
  PlaneTakeoff, 
  MapPin, 
  Building2, 
  GraduationCap, 
  Briefcase, 
  Mail, 
  Phone, 
  ChevronRight,
  CheckCircle2,
  Rocket,
  Award,
  Users,
  ShieldCheck,
  Target,
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Lock
} from 'lucide-react';

const SectionTitle = ({ title, subtitle }: { title: string, subtitle?: string }) => (
  <div className="flex flex-col items-center mb-10 relative mt-16">
    <div className="relative flex items-center justify-center">
      <div className="absolute w-[120%] h-12 bg-[#FF6600]/10 rounded-full blur-md" />
      <div className="bg-gradient-to-r from-[#003366] via-[#0055A4] to-[#003366] text-white px-16 py-3 rounded-tl-3xl rounded-br-3xl shadow-[0_8px_20px_rgba(0,85,164,0.3)] z-10 relative overflow-hidden group">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="absolute -left-10 top-0 w-8 h-full bg-white/20 skew-x-[45deg] group-hover:translate-x-[400px] transition-transform duration-1000 ease-in-out" />
        <h2 className="text-3xl font-black tracking-[0.2em] relative z-10">{title}</h2>
      </div>
    </div>
    {subtitle && (
      <div className="mt-4 text-[#0055A4] font-bold tracking-widest bg-white shadow-sm border border-[#EAF4FC] px-6 py-1.5 rounded-full text-sm">
        {subtitle}
      </div>
    )}
  </div>
);

const Tag = ({ children, isOrange = false, onClick }: { children: React.ReactNode, isOrange?: boolean, onClick?: () => void }) => (
  <button 
    onClick={onClick}
    className={`px-4 py-2 rounded-full text-sm font-bold transition-all shadow-sm flex items-center gap-2 group ${
    isOrange 
      ? 'bg-[#FF6600]/10 text-[#E65C00] border border-[#FF6600]/20 hover:bg-[#FF6600] hover:text-white' 
      : 'bg-white text-[#0055A4] border border-[#B3D4FF] hover:bg-[#0055A4] hover:text-white hover:border-[#0055A4]'
  }`}>
    {children}
    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
  </button>
);

type ViewState = 'home' | 'apply' | 'success' | 'admin' | 'admin-login';

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [selectedPosition, setSelectedPosition] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    school: '',
    major: '',
    graduationYear: '',
    preferredLocation: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin State
  const [adminPassword, setAdminPassword] = useState('');
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);

  const expertPositions = [
    "气动设计工程师",
    "性能、操稳计算工程师",
    "飞行控制与管理工程师",
    "动力系统集成高级工程师",
    "结构设计高级/主任工程师",
    "飞机载荷副主任工程师",
    "飞机航电电气系统工程师",
    "六性主任师",
    "嵌入式软件开发岗",
    "飞机电气系统工程师"
  ];

  const graduatePositions = [
    "软件工程师",
    "工程力学工程师",
    "机械工程工程师",
    "材料科学与工程工程师",
    "动力工程工程师",
    "电气工程工程师",
    "电子信息工程工程师",
    "通讯工程工程师",
    "计算机科学与技术工程师",
    "航空宇航科学与工程师"
  ];

  const handleSelectPosition = (pos: string) => {
    setSelectedPosition(pos);
    setView('apply');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'applications'), {
        ...formData,
        position: selectedPosition,
        createdAt: serverTimestamp()
      });
      setView('success');
      setFormData({
        name: '',
        phone: '',
        email: '',
        school: '',
        major: '',
        graduationYear: '',
        preferredLocation: ''
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error("Error submitting application: ", error);
      alert("提交失败，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin123') {
      setView('admin');
      loadApplications();
    } else {
      alert('密码错误');
    }
  };

  const loadApplications = async () => {
    setIsLoadingAdmin(true);
    try {
      const q = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const apps: any[] = [];
      querySnapshot.forEach((doc) => {
        apps.push({ id: doc.id, ...doc.data() });
      });
      setApplications(apps);
    } catch (error) {
      console.error("Error loading applications: ", error);
      alert("加载数据失败");
    } finally {
      setIsLoadingAdmin(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#DCEEFF] text-[#333] font-sans selection:bg-[#FF6600] selection:text-white">
      
      {/* Top Navigation */}
      <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-white/50 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('home')}>
            <div className="h-10 bg-[#0055A4] p-1.5 rounded-lg flex items-center justify-center shadow-sm">
              <img src="/logo.png" alt="Logo" className="h-full object-contain mix-blend-screen brightness-0 invert" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <span className="text-[#003366] font-bold tracking-wider text-xl">君熙飞机工业</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-bold text-[#003366]">
            <button onClick={() => setView('home')} className="hover:text-[#FF6600] transition-colors">招聘首页</button>
            <div className="w-1 h-1 bg-[#0055A4]/30 rounded-full" />
            <button onClick={() => setView('admin-login')} className="hover:text-[#FF6600] transition-colors">企业后台</button>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10">
        
        {view === 'home' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-12"
          >
            {/* Hero Section */}
            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl flex items-center px-16 group">
              <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-multiply opacity-90 transition-transform duration-1000 group-hover:scale-105"
                style={{ 
                  backgroundImage: 'url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=1200")',
                  filter: 'contrast(1.1) saturate(1.3) sepia(0.2) hue-rotate(-5deg) blur(0.5px)',
                }}
              />
              <div className="absolute inset-0 bg-[#0055A4] -z-20" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#001E3C]/95 via-[#0055A4]/80 to-transparent" />
              
              <div className="relative z-10 max-w-2xl text-left">
                <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md mb-8">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF6600] animate-pulse" />
                  <span className="text-sm font-bold tracking-widest text-white">27届秋招开启</span>
                </div>
                
                <h1 className="text-6xl font-black tracking-widest text-white drop-shadow-md mb-6 leading-tight">
                  智领低空<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF] via-[#FFE5D9] to-[#FF6600]">共创未来</span>
                </h1>
                
                <p className="text-xl text-white/90 tracking-[0.2em] font-light">
                  赤壁市君熙飞机工业有限公司
                </p>
              </div>
            </div>

            {/* Content Modules */}
            <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-12 border border-white/50 shadow-[0_10px_40px_rgba(0,85,164,0.05)]">
              
              {/* ================= Module 1: 公司简介 ================= */}
              <SectionTitle title="公司简介" subtitle="COMPANY PROFILE" />
              <div className="bg-white/95 p-8 rounded-3xl shadow-sm border border-white/50 relative overflow-hidden mb-16">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#DCEEFF]/50 to-transparent rounded-bl-full" />
                <p className="text-[#444] leading-loose text-justify text-lg indent-8 mb-6 relative z-10">
                  <strong className="text-[#0055A4]">赤壁市君熙飞机工业有限公司</strong>是由西安俊凯无人机系统有限公司与赤壁市国资企业中试谷（咸宁）低空经济发展有限公司共同成立的合资企业，是一家专业从事大型固定翼无人货运飞行器研发设计、生产制造、试验验证、服务保障的科技型公司。公司总部位于湖北省赤壁市中试谷，研发中心设在西安市经开区。
                </p>
                <p className="text-[#444] leading-loose text-justify text-lg indent-8 relative z-10">
                  公司聚焦<strong className="text-[#FF6600]">无人运输机研发与制造</strong>战略性新兴产业集群。在研的CG系列大型固定翼无人货运系统，定位于“大载重、长航时”多功能智能空中运输平台。CG-1000型起飞重量3.15吨，商载1.2吨，飞行距离1000公里，具备大开口货舱、智能空投等特点，吨公里成本比全货机至少降低30%。
                </p>
              </div>

              {/* ================= Module 4: 招聘岗位 ================= */}
              <SectionTitle title="热招岗位" subtitle="OPEN POSITIONS" />
              
              <div className="flex flex-col gap-8 mb-16">
                {/* Category 1 */}
                <div className="bg-white/95 p-8 rounded-3xl shadow-sm border border-white/50 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-6">
                    <Target size={28} className="text-[#FF6600]" />
                    <h3 className="text-2xl font-bold text-[#003366]">高级 / 专家岗</h3>
                    <div className="ml-4 text-sm bg-[#FF6600]/10 text-[#E65C00] px-3 py-1 rounded-full font-bold">社招</div>
                    <p className="ml-auto text-sm text-[#666] font-medium">点击岗位直接投递</p>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {expertPositions.map(pos => (
                      <Tag key={pos} isOrange onClick={() => handleSelectPosition(pos)}>{pos}</Tag>
                    ))}
                  </div>
                </div>

                {/* Category 2 */}
                <div className="bg-white/95 p-8 rounded-3xl shadow-sm border border-white/50 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-6">
                    <Award size={28} className="text-[#0055A4]" />
                    <h3 className="text-2xl font-bold text-[#003366]">大学生招聘岗</h3>
                    <div className="ml-4 text-sm bg-[#0055A4]/10 text-[#0055A4] px-3 py-1 rounded-full font-bold">校招</div>
                    <p className="ml-auto text-sm text-[#666] font-medium">点击岗位直接投递</p>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {graduatePositions.map(pos => (
                      <Tag key={pos} onClick={() => handleSelectPosition(pos)}>{pos}</Tag>
                    ))}
                  </div>
                </div>
              </div>

              {/* ================= Module 5: 工作地点 ================= */}
              <SectionTitle title="工作地点" subtitle="WORK LOCATIONS" />
              <div className="grid grid-cols-2 gap-8">
                <div className="bg-white/95 rounded-2xl overflow-hidden shadow-sm border border-white/50 group relative">
                  <div className="h-48 bg-[#003366] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1590494165264-1ebe3602eb80?auto=format&fit=crop&q=80&w=800')] opacity-40 bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
                    <MapPin size={56} className="text-white relative z-10 opacity-80" />
                  </div>
                  <div className="p-8 text-center">
                    <h3 className="text-2xl font-black text-[#003366] mb-2 tracking-widest">湖北 · 赤壁</h3>
                    <p className="text-[#666] font-medium">中试谷智能无人系统测试基地</p>
                  </div>
                </div>

                <div className="bg-white/95 rounded-2xl overflow-hidden shadow-sm border border-white/50 group relative">
                  <div className="h-48 bg-[#0055A4] relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&q=80&w=800')] opacity-40 bg-cover bg-center group-hover:scale-105 transition-transform duration-700" />
                    <MapPin size={56} className="text-white relative z-10 opacity-80" />
                  </div>
                  <div className="p-8 text-center">
                    <h3 className="text-2xl font-black text-[#003366] mb-2 tracking-widest">陕西 · 西安</h3>
                    <p className="text-[#666] font-medium">阎良航空城 / 经开区</p>
                  </div>
                </div>
              </div>

            </div>
            
            <div className="bg-white p-6 rounded-3xl flex flex-col items-center justify-center shadow-[0_10px_40px_rgba(0,85,164,0.05)] border border-white/50 w-72 mx-auto mt-4">
              <h3 className="text-xl font-bold text-[#003366] mb-4">手机扫码投递</h3>
              <div className="p-4 border-2 border-[#EAF4FC] rounded-2xl mb-4 bg-white">
                <QRCodeCanvas 
                  value={window.location.href} 
                  size={180} 
                  level="H" 
                  fgColor="#000000" 
                />
              </div>
              <p className="text-sm text-[#666] font-medium text-center leading-relaxed">分享此二维码给候选人<br/>扫描后即可在线选择岗位并投递简历</p>
            </div>
            
          </motion.div>
        )}

        {view === 'apply' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto"
          >
            <button 
              onClick={() => setView('home')}
              className="flex items-center gap-2 text-[#0055A4] font-bold mb-6 hover:text-[#FF6600] transition-colors"
            >
              <ArrowLeft size={20} />
              返回岗位列表
            </button>

            <div className="bg-white rounded-3xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-[#0055A4] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -translate-y-10 translate-x-10" />
                <h2 className="text-3xl font-black tracking-wider mb-2 relative z-10">岗位申请</h2>
                <p className="text-white/80 font-medium relative z-10">您正在申请：<span className="text-white font-bold">{selectedPosition}</span></p>
              </div>

              <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-6">
                <div>
                  <label className="block text-sm font-bold text-[#003366] mb-2">姓名 <span className="text-[#FF6600]">*</span></label>
                  <input required name="name" value={formData.name} onChange={handleFormChange} type="text" className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" placeholder="请输入您的真实姓名" />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-[#003366] mb-2">联系电话 <span className="text-[#FF6600]">*</span></label>
                    <input required name="phone" value={formData.phone} onChange={handleFormChange} type="tel" className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" placeholder="您的手机号码" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#003366] mb-2">电子邮箱 <span className="text-[#FF6600]">*</span></label>
                    <input required name="email" value={formData.email} onChange={handleFormChange} type="email" className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" placeholder="用于接收通知" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#003366] mb-2">毕业院校 <span className="text-[#FF6600]">*</span></label>
                  <input required name="school" value={formData.school} onChange={handleFormChange} type="text" className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" placeholder="请输入您的最高学历毕业院校" />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-[#003366] mb-2">所学专业 <span className="text-[#FF6600]">*</span></label>
                    <input required name="major" value={formData.major} onChange={handleFormChange} type="text" className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" placeholder="例如：飞行器设计" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#003366] mb-2">毕业年份 <span className="text-[#FF6600]">*</span></label>
                    <select required name="graduationYear" value={formData.graduationYear} onChange={handleFormChange} className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all">
                      <option value="">请选择毕业年份</option>
                      <option value="2027">2027届</option>
                      <option value="2026">2026届</option>
                      <option value="2025">2025届</option>
                      <option value="other">其他（社招）</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#003366] mb-2">期望工作地点 <span className="text-[#FF6600]">*</span></label>
                  <select required name="preferredLocation" value={formData.preferredLocation} onChange={handleFormChange} className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all">
                    <option value="">请选择期望工作地点</option>
                    <option value="xian">陕西 · 西安</option>
                    <option value="chibi">湖北 · 赤壁</option>
                    <option value="any">服从分配</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-[#EAF4FC]">
                  <button disabled={isSubmitting} type="submit" className="w-full bg-[#FF6600] hover:bg-[#E65C00] text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-[#FF6600]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
                    <PlaneTakeoff size={24} />
                    {isSubmitting ? '正在提交...' : '确认投递'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {view === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto mt-20"
          >
            <div className="bg-white rounded-3xl shadow-xl border border-white/50 overflow-hidden text-center p-12">
              <div className="w-24 h-24 bg-[#EAF4FC] text-[#0055A4] rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={50} />
              </div>
              <h2 className="text-3xl font-black text-[#003366] mb-4">投递成功！</h2>
              <p className="text-[#666] text-lg mb-8 leading-relaxed">
                感谢您申请 <strong className="text-[#0055A4]">{selectedPosition}</strong> 岗位。<br/>
                您的简历信息已成功录入人才库，我们的HR团队将尽快进行初步筛选，并与合适的候选人取得联系。
              </p>
              
              <button 
                onClick={() => setView('home')}
                className="bg-[#0055A4] hover:bg-[#003366] text-white font-bold px-8 py-3 rounded-full shadow-lg transition-all"
              >
                返回首页
              </button>

              <div className="mt-12 pt-8 border-t border-[#EAF4FC] text-left">
                <p className="text-sm text-[#999] mb-4 text-center">如有疑问，请通过以下方式联系我们</p>
                <div className="flex justify-center gap-8">
                  <div className="flex items-center gap-2 text-[#444] font-medium">
                    <Mail size={18} className="text-[#0055A4]" />
                    zhulisha@jxplane.com
                  </div>
                  <div className="flex items-center gap-2 text-[#444] font-medium">
                    <Phone size={18} className="text-[#0055A4]" />
                    18292042996
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'admin-login' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto mt-20"
          >
            <div className="bg-white rounded-3xl shadow-xl border border-white/50 overflow-hidden">
              <div className="bg-[#003366] p-8 text-white text-center">
                <Lock size={40} className="mx-auto mb-4" />
                <h2 className="text-2xl font-black tracking-wider">人才库后台登录</h2>
              </div>
              <form onSubmit={handleAdminLogin} className="p-8 flex flex-col gap-6">
                <div>
                  <label className="block text-sm font-bold text-[#003366] mb-2">管理员密码</label>
                  <input 
                    required 
                    type="password" 
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#EAF4FC] bg-[#F4F9FF] focus:outline-none focus:ring-2 focus:ring-[#0055A4]/50 focus:bg-white transition-all" 
                    placeholder="请输入密码 (默认: admin123)" 
                  />
                </div>
                <button type="submit" className="w-full bg-[#0055A4] hover:bg-[#003366] text-white font-bold text-lg py-3 rounded-xl shadow-lg transition-all">
                  登录
                </button>
                <button type="button" onClick={() => setView('home')} className="text-sm text-[#666] hover:text-[#0055A4]">
                  返回首页
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {view === 'admin' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-6xl mx-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#0055A4] rounded-xl flex items-center justify-center text-white shadow-lg">
                  <LayoutDashboard size={24} />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-[#003366]">应聘人员管理</h2>
                  <p className="text-[#666] font-medium mt-1">查看和管理所有的投递记录</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={loadApplications}
                  disabled={isLoadingAdmin}
                  className="px-6 py-2 bg-white text-[#0055A4] font-bold rounded-xl shadow-sm border border-[#EAF4FC] hover:bg-[#F4F9FF] transition-colors"
                >
                  {isLoadingAdmin ? '刷新中...' : '刷新数据'}
                </button>
                <button 
                  onClick={() => { setView('home'); setAdminPassword(''); }}
                  className="flex items-center gap-2 px-6 py-2 bg-[#FEE2E2] text-[#DC2626] font-bold rounded-xl shadow-sm hover:bg-[#FECACA] transition-colors"
                >
                  <LogOut size={18} />
                  退出管理
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-lg border border-white/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-[#F4F9FF] border-b border-[#EAF4FC] text-[#003366]">
                      <th className="px-6 py-4 font-bold">投递时间</th>
                      <th className="px-6 py-4 font-bold">应聘岗位</th>
                      <th className="px-6 py-4 font-bold">姓名</th>
                      <th className="px-6 py-4 font-bold">联系电话</th>
                      <th className="px-6 py-4 font-bold">毕业院校</th>
                      <th className="px-6 py-4 font-bold">专业</th>
                      <th className="px-6 py-4 font-bold">工作地点</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAF4FC]">
                    {applications.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-[#666]">
                          {isLoadingAdmin ? '加载中...' : '暂无应聘记录'}
                        </td>
                      </tr>
                    ) : (
                      applications.map((app) => (
                        <tr key={app.id} className="hover:bg-[#F4F9FF]/50 transition-colors">
                          <td className="px-6 py-4 text-sm text-[#666]">
                            {app.createdAt ? new Date(app.createdAt.toDate()).toLocaleString() : '刚刚'}
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-[#0055A4]/10 text-[#0055A4] px-3 py-1 rounded-full text-sm font-bold">
                              {app.position}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-[#333]">{app.name}</td>
                          <td className="px-6 py-4 text-[#666] font-mono">{app.phone}</td>
                          <td className="px-6 py-4 text-[#333]">{app.school} <span className="text-[#999] text-sm">({app.graduationYear}届)</span></td>
                          <td className="px-6 py-4 text-[#666]">{app.major}</td>
                          <td className="px-6 py-4 text-[#666]">
                            {app.preferredLocation === 'xian' ? '西安' : app.preferredLocation === 'chibi' ? '赤壁' : '服从分配'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

      </main>
      
      {/* Footer */}
      <footer className="bg-[#003366] text-white py-12 text-center mt-auto border-t border-white/10">
        <div className="inline-flex items-center gap-6 mb-6">
          <span className="w-16 h-[2px] bg-gradient-to-r from-transparent to-white/30" />
          <p className="tracking-[0.4em] font-black text-xl italic text-white/90">逐梦蓝天，智造未来</p>
          <span className="w-16 h-[2px] bg-gradient-to-l from-transparent to-white/30" />
        </div>
        <p className="text-white/50 text-sm tracking-widest mb-2">赤壁市君熙飞机工业有限公司 &copy; {new Date().getFullYear()}</p>
        <p className="text-white/30 text-xs">地址：湖北省赤壁市中试谷 / 陕西省西安市经开区</p>
      </footer>
    </div>
  );
}


