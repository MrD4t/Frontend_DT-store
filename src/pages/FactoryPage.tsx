import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Factory,
  FlaskConical,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  Warehouse,
  ZoomIn,
} from 'lucide-react';
import { ImageLightbox, type LightboxImageItem } from '../components/ImageLightbox';
import { resolveAssetUrl } from '../utils/format';
import '../styles/factory.css';

interface FactoryStage {
  id: string;
  step: string;
  shortName: string;
  title: string;
  summary: string;
  highlights: string[];
  photos: { file: string; caption: string }[];
}

const CAMPUS_PHOTOS = [
  {
    file: '/images/factory/factory-overview.webp',
    caption: 'Toàn cảnh Nhà máy Yến sào Duy Trang — KCN Đắc Lộc, Nha Trang',
  },
  {
    file: '/images/factory/gate-hero.webp',
    caption: 'Cổng chính nhà máy Yến sào DT FOOD với nhận diện vàng đồng',
  },
  {
    file: '/images/factory/campus-1.webp',
    caption: 'Khuôn viên xanh sạch và khu đón tiếp khách tham quan',
  },
  {
    file: '/images/factory/campus-2.webp',
    caption: 'Không gian nội khu ngăn nắp, tách biệt khu sản xuất và khu văn phòng',
  },
  {
    file: '/images/factory/campus-3.webp',
    caption: 'Hạ tầng đồng bộ phục vụ vận chuyển và xuất khẩu',
  },
];

const PRODUCTION_STAGES: FactoryStage[] = [
  {
    id: 'rd',
    step: '01',
    shortName: 'Phòng R&D',
    title: 'Nghiên cứu & Kiểm nghiệm chất lượng (R&D)',
    summary:
      'Mọi lô tổ yến nguyên liệu và công thức sản phẩm đều đi qua phòng thí nghiệm R&D để kiểm soát chặt chẽ chỉ tiêu vi sinh, độ ẩm, độ tinh khiết và giá trị dinh dưỡng trước khi đưa vào sản xuất hàng loạt.',
    highlights: [
      'Kiểm định tổ yến đầu vào theo tiêu chuẩn an toàn thực phẩm nghiêm ngặt.',
      'Nghiên cứu công thức yến chưng đa dạng: đường phèn, không đường, đông trùng hạ thảo, trẻ em.',
      'Lưu mẫu đối chứng từng lô sản xuất để đảm bảo khả năng truy xuất nguồn gốc 100%.',
    ],
    photos: [
      { file: '/images/factory/rd-1.webp', caption: 'Phòng R&D kiểm nghiệm mẫu nguyên liệu yến sào' },
      { file: '/images/factory/rd-2.webp', caption: 'Đội ngũ kỹ thuật đánh giá cảm quan và công thức sản phẩm' },
      { file: '/images/factory/rd-3.webp', caption: 'Thiết bị đo kiểm chỉ tiêu chất lượng tại phòng R&D' },
    ],
  },
  {
    id: 'feather',
    step: '02',
    shortName: 'Nhặt lông yến',
    title: 'Sơ chế & Nhặt lông yến thủ công trong phòng sạch',
    summary:
      'Tổ yến thô được ngâm nở bằng nguồn nước tinh khiết và làm sạch lông, tạp chất hoàn toàn thủ công bởi đội ngũ kỹ thuật viên giàu kinh nghiệm, giữ nguyên cấu trúc sợi yến dài và dưỡng chất tự nhiên.',
    highlights: [
      'Quy trình sơ chế thủ công tỉ mỉ, không sử dụng hóa chất tẩy trắng hay phụ gia tạo sợi.',
      'Nhân sự tuân thủ trang phục bảo hộ phòng sạch, kiểm soát vệ sinh tay và dụng cụ liên tục.',
      'Phân loại từng phần sợi yến đồng đều trước khi chuyển sang dây chuyền định lượng.',
    ],
    photos: [
      { file: '/images/factory/feather-1.webp', caption: 'Khu vực sơ chế và nhặt lông yến phòng sạch' },
      { file: '/images/factory/feather-2.webp', caption: 'Kỹ thuật viên làm sạch tạp chất tỉ mỉ từng tổ yến' },
      { file: '/images/factory/feather-3.webp', caption: 'Bàn thao tác inox chuẩn vệ sinh an toàn thực phẩm' },
      { file: '/images/factory/feather-4.webp', caption: 'Kiểm tra độ tinh sạch sợi yến sau sơ chế' },
      { file: '/images/factory/feather-5.webp', caption: 'Sợi yến tinh sạch sẵn sàng cho công đoạn chưng cất' },
    ],
  },
  {
    id: 'production',
    step: '03',
    shortName: 'Sản xuất & Tiệt trùng',
    title: 'Dây chuyền chiết rót khép kín & Hấp tiệt trùng',
    summary:
      'Yến sào sau sơ chế được định lượng chính xác vào hũ thủy tinh tiệt trùng, phối trộn dịch chưng, siết nắp chân không tự động và đưa vào hệ thống nồi hấp tiệt trùng áp suất cao theo chu trình chuẩn hóa.',
    highlights: [
      'Dây chuyền máy móc hiện đại vận hành theo nguyên tắc một chiều, hạn chế nhiễm chéo.',
      'Công nghệ siết nắp chân không kết hợp tiệt trùng nhiệt chuẩn xác giúp bảo quản tự nhiên không cần chất bảo quản.',
      'Kiểm soát tự động nhiệt độ, áp suất và thời gian chưng để sợi yến giữ độ dai mềm đặc trưng.',
    ],
    photos: [
      { file: '/images/factory/prod-1.webp', caption: 'Hệ thống dây chuyền sản xuất nước yến khép kín' },
      { file: '/images/factory/prod-2.webp', caption: 'Khu vực máy móc chế biến và chiết rót tự động' },
      { file: '/images/factory/prod-3.webp', caption: 'Vận hành thiết bị tiệt trùng và kiểm soát thông số' },
      { file: '/images/factory/prod-4.webp', caption: 'Dây chuyền băng tải hũ yến trong phân xưởng sạch' },
      { file: '/images/factory/prod-5.webp', caption: 'Thiết bị inox chuẩn công nghiệp thực phẩm tại nhà máy' },
      { file: '/images/factory/prod-6.webp', caption: 'Kiểm tra chất lượng bán thành phẩm trên dây chuyền' },
      { file: '/images/factory/prod-7.webp', caption: 'Khu vực xử lý nhiệt và ổn định sản phẩm sau tiệt trùng' },
      { file: '/images/factory/prod-8.webp', caption: 'Tổng thể phân xưởng máy móc sản xuất Yến sào DT FOOD' },
    ],
  },
  {
    id: 'packaging',
    step: '04',
    shortName: 'Đóng gói',
    title: 'Kiểm tra ngoại quan, dán tem & Đóng gói thành phẩm',
    summary:
      'Mỗi hũ yến sau tiệt trùng được soi kiểm tra độ kín nắp, dán nhãn, in ngày sản xuất / hạn sử dụng rõ nét và đóng hộp quà sang trọng sẵn sàng đến tay người tiêu dùng.',
    highlights: [
      'Kiểm tra ngoại quan từng hũ, loại bỏ ngay sản phẩm không đạt chuẩn độ kín chân không.',
      'Đóng gói đa dạng quy cách: hũ lẻ 70ml, lốc 6 hũ, hộp quà biếu sang trọng và khay thùng.',
      'Đầy đủ mã vạch, số lô, ngày sản xuất và thông tin công bố chất lượng theo quy định.',
    ],
    photos: [
      { file: '/images/factory/pack-1.webp', caption: 'Khu vực hoàn thiện và đóng gói thành phẩm Yến sào' },
      { file: '/images/factory/pack-2.webp', caption: 'Kiểm tra nhãn mác và xếp hộp quà tặng cao cấp' },
      { file: '/images/factory/pack-3.webp', caption: 'Đóng thùng tiêu chuẩn chuẩn bị nhập kho thành phẩm' },
    ],
  },
  {
    id: 'warehouse',
    step: '05',
    shortName: 'Kho bãi',
    title: 'Kho bảo quản tiêu chuẩn & Phân phối toàn quốc',
    summary:
      'Thành phẩm được lưu trữ trên hệ thống kệ pallet phân khu khoa học, kiểm soát nhiệt độ và thông thoáng ổn định, đáp ứng nhanh đơn hàng đại lý, siêu thị toàn quốc và xuất khẩu.',
    highlights: [
      'Phân tách rõ khu nguyên liệu, khu bao bì và khu thành phẩm theo nguyên tắc FIFO/FEFO.',
      'Kho bãi sạch sẽ, thoáng mát, đảm bảo chất lượng sản phẩm ổn định trong suốt hạn sử dụng.',
      'Năng lực cung ứng lớn cho hệ thống siêu thị, đại lý toàn quốc và đối tác xuất khẩu.',
    ],
    photos: [
      { file: '/images/factory/warehouse-1.webp', caption: 'Hệ thống kho lưu trữ thành phẩm sạch sẽ, ngăn nắp' },
      { file: '/images/factory/warehouse-2.webp', caption: 'Khu vực tập kết hàng hóa sẵn sàng xuất kho toàn quốc' },
    ],
  },
];

const VISITOR_PHOTOS = [
  { file: '/images/factory/visitor-1.webp', caption: 'Đón tiếp đoàn khách tham quan tại nhà máy Yến sào DT FOOD' },
  { file: '/images/factory/visitor-2.webp', caption: 'Giới thiệu quy trình sản xuất minh bạch cho đối tác & khách hàng' },
  { file: '/images/factory/visitor-3.webp', caption: 'Khách tham quan tìm hiểu khu trưng bày sản phẩm DTNest & KhaNest' },
  { file: '/images/factory/visitor-4.webp', caption: 'Đoàn đối tác trải nghiệm trực tiếp không gian nhà máy tại Nha Trang' },
  { file: '/images/factory/visitor-5.webp', caption: 'Hoạt động giao lưu và giới thiệu tiêu chuẩn chất lượng DT GROUP' },
  { file: '/images/factory/visitor-6.webp', caption: 'Khách hàng tham quan khu vực sản xuất và dùng thử sản phẩm' },
  { file: '/images/factory/visitor-7.webp', caption: 'Lưu niệm cùng đoàn khách tham quan tại khuôn viên nhà máy' },
  { file: '/images/factory/visitor-8.webp', caption: 'Kết nối hợp tác phân phối cùng các đối tác trong và ngoài nước' },
];

export const FactoryPage: React.FC = () => {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [lightboxState, setLightboxState] = useState<{
    open: boolean;
    images: LightboxImageItem[];
    index: number;
    title: string;
  }>({
    open: false,
    images: [],
    index: 0,
    title: '',
  });

  const processSectionRef = useRef<HTMLElement | null>(null);
  const activeStage = PRODUCTION_STAGES[activeStageIdx];

  const campusLightboxImages = useMemo<LightboxImageItem[]>(
    () => CAMPUS_PHOTOS.map((p) => ({ src: resolveAssetUrl(p.file), alt: p.caption })),
    []
  );

  const stageLightboxImages = useMemo<LightboxImageItem[]>(
    () => activeStage.photos.map((p) => ({ src: resolveAssetUrl(p.file), alt: p.caption })),
    [activeStage]
  );

  const visitorLightboxImages = useMemo<LightboxImageItem[]>(
    () => VISITOR_PHOTOS.map((p) => ({ src: resolveAssetUrl(p.file), alt: p.caption })),
    []
  );

  const openLightbox = (images: LightboxImageItem[], index: number, title: string) => {
    setLightboxState({ open: true, images, index, title });
  };

  const scrollToProcess = () => {
    processSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stageGalleryColsClass =
    activeStage.photos.length === 2
      ? 'cols-2'
      : activeStage.photos.length === 3
      ? 'cols-3'
      : '';

  return (
    <div className="fac-page">
      <nav className="breadcrumb" aria-label="Đường dẫn trang">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/gioi-thieu">Giới thiệu</Link>
        <span>/</span>
        <strong>Nhà máy Yến sào</strong>
      </nav>

      {/* Hero Editorial */}
      <section className="fac-hero" aria-label="Giới thiệu Nhà máy Yến sào DT FOOD">
        <div className="fac-hero-copy">
          <span className="fac-eyebrow">
            <Factory size={14} /> DT GROUP • KCN ĐẮC LỘC, NHA TRANG
          </span>
          <h1 className="serif fac-hero-title">
            Nhà Máy Yến Sào Duy Trang — Chuẩn Quốc Tế Giữa Lòng Khánh Hòa
          </h1>
          <p className="fac-hero-lead">
            Sở hữu dây chuyền sản xuất khép kín một chiều cùng phòng kiểm nghiệm R&amp;D riêng biệt,
            Nhà máy Yến sào DT FOOD mang đến những dòng sản phẩm <strong>DTNest</strong> và{' '}
            <strong>KhaNest</strong> tinh khiết, giữ trọn dưỡng chất tự nhiên và minh bạch trong
            từng công đoạn.
          </p>
          <div className="fac-hero-certs">
            <span className="fac-cert-pill">
              <ShieldCheck size={15} /> ISO 22000 &amp; HACCP
            </span>
            <span className="fac-cert-pill">
              <Award size={15} /> Chuẩn FDA Hoa Kỳ
            </span>
            <span className="fac-cert-pill">
              <Sparkles size={15} /> Không chất bảo quản
            </span>
          </div>
          <div className="fac-hero-actions">
            <button type="button" className="fac-btn-gold" onClick={scrollToProcess}>
              <span>Khám phá quy trình 5 công đoạn</span>
              <ArrowRight size={16} />
            </button>
            <Link to="/?danh_muc=1" className="fac-btn-ghost-light">
              <span>Xem sản phẩm Yến sào</span>
            </Link>
          </div>
        </div>

        <button
          type="button"
          className="fac-hero-media"
          onClick={() => openLightbox(campusLightboxImages, 1, 'Cổng & Khuôn viên Nhà máy Yến sào')}
          aria-label="Phóng to ảnh Cổng chính Nhà máy Yến sào DT FOOD"
        >
          <img
            src={resolveAssetUrl('/images/factory/gate-hero.webp')}
            alt="Cổng chính Nhà máy Yến sào DT FOOD tại KCN Đắc Lộc, Nha Trang"
          />
          <span className="fac-hero-caption">
            <span>Cổng chính Nhà máy Yến sào DT FOOD — KCN Đắc Lộc, Nha Trang</span>
            <span className="fac-zoom-chip" aria-hidden="true">
              <ZoomIn size={15} />
            </span>
          </span>
        </button>
      </section>

      {/* Key Metrics */}
      <section className="fac-stats-grid" aria-label="Thông số nổi bật của nhà máy">
        <div className="fac-stat-card">
          <span className="fac-stat-icon">
            <FlaskConical size={20} />
          </span>
          <div>
            <strong className="fac-stat-value">5 Công đoạn khép kín</strong>
            <span className="fac-stat-label">Từ phòng R&amp;D, nhặt lông thủ công đến tiệt trùng &amp; kho vận</span>
          </div>
        </div>
        <div className="fac-stat-card">
          <span className="fac-stat-icon">
            <ShieldCheck size={20} />
          </span>
          <div>
            <strong className="fac-stat-value">FDA • ISO • HACCP</strong>
            <span className="fac-stat-label">Kiểm soát an toàn thực phẩm đáp ứng nội địa &amp; xuất khẩu</span>
          </div>
        </div>
        <div className="fac-stat-card">
          <span className="fac-stat-icon">
            <Building2 size={20} />
          </span>
          <div>
            <strong className="fac-stat-value">KCN Đắc Lộc, Nha Trang</strong>
            <span className="fac-stat-label">Vị trí thuận lợi ngay thủ phủ yến sào Khánh Hòa</span>
          </div>
        </div>
        <div className="fac-stat-card">
          <span className="fac-stat-icon">
            <Users size={20} />
          </span>
          <div>
            <strong className="fac-stat-value">100% Minh bạch</strong>
            <span className="fac-stat-label">Thường xuyên đón tiếp đoàn khách &amp; đối tác tham quan thực tế</span>
          </div>
        </div>
      </section>

      {/* Section 1: Toàn cảnh & Khuôn viên */}
      <section className="fac-section" aria-labelledby="fac-campus-heading">
        <div className="fac-section-head">
          <div>
            <span className="fac-section-kicker">
              <Building2 size={14} /> Không gian &amp; Hạ tầng
            </span>
            <h2 id="fac-campus-heading" className="serif fac-section-title">
              Cổng chính &amp; Khuôn viên Nhà máy Yến sào
            </h2>
            <p className="fac-section-desc">
              Được quy hoạch bài bản tại KCN Đắc Lộc (xã Vĩnh Phương, TP. Nha Trang), nhà máy có
              khuôn viên rộng rãi, xanh sạch, phân tách rõ khu vực đón tiếp khách tham quan, khu
              hành chính và phân xưởng sản xuất đạt chuẩn vệ sinh an toàn thực phẩm.
            </p>
          </div>
        </div>

        <div className="fac-bento-grid">
          {CAMPUS_PHOTOS.map((photo, idx) => (
            <button
              key={photo.file}
              type="button"
              className="fac-photo-tile"
              onClick={() => openLightbox(campusLightboxImages, idx, 'Cổng & Khuôn viên Nhà máy Yến sào')}
              aria-label={`Phóng to ảnh: ${photo.caption}`}
            >
              <img src={resolveAssetUrl(photo.file)} alt={photo.caption} loading={idx === 0 ? 'eager' : 'lazy'} />
              <span className="fac-photo-bar">
                <span>{photo.caption}</span>
                <ZoomIn size={14} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section 2: Quy trình 5 công đoạn */}
      <section
        ref={processSectionRef}
        className="fac-section"
        style={{ scrollMarginTop: 84 }}
        aria-labelledby="fac-process-heading"
      >
        <div className="fac-section-head">
          <div>
            <span className="fac-section-kicker">
              <Factory size={14} /> Quy trình một chiều khép kín
            </span>
            <h2 id="fac-process-heading" className="serif fac-section-title">
              5 Công đoạn Sản xuất Yến sào Chuẩn Chất lượng
            </h2>
            <p className="fac-section-desc">
              Chọn từng công đoạn bên dưới để xem hình ảnh thực tế tại phân xưởng và các tiêu chuẩn
              kiểm soát chất lượng nghiêm ngặt của DT FOOD.
            </p>
          </div>
        </div>

        <div className="fac-process-tabs" role="tablist" aria-label="Các công đoạn sản xuất Yến sào">
          {PRODUCTION_STAGES.map((stage, idx) => {
            const isActive = idx === activeStageIdx;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fac-step-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveStageIdx(idx)}
              >
                <span className="fac-step-num">Bước {stage.step}</span>
                <span className="fac-step-name">{stage.shortName}</span>
                <span className="fac-step-count">{stage.photos.length} ảnh thực tế</span>
              </button>
            );
          })}
        </div>

        <div className="fac-stage-panel" role="tabpanel" aria-label={activeStage.title}>
          <div className="fac-stage-top">
            <div>
              <span className="fac-stage-badge">
                Công đoạn {activeStage.step} / 05 • {activeStage.shortName}
              </span>
              <h3 className="serif fac-stage-title">{activeStage.title}</h3>
              <p className="fac-stage-summary">{activeStage.summary}</p>
            </div>
            <ul className="fac-stage-points">
              {activeStage.highlights.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={17} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`fac-stage-gallery ${stageGalleryColsClass}`}>
            {activeStage.photos.map((photo, idx) => (
              <button
                key={photo.file}
                type="button"
                className="fac-stage-photo"
                onClick={() =>
                  openLightbox(
                    stageLightboxImages,
                    idx,
                    `Bước ${activeStage.step}: ${activeStage.shortName}`
                  )
                }
                aria-label={`Phóng to ảnh: ${photo.caption}`}
              >
                <img src={resolveAssetUrl(photo.file)} alt={photo.caption} loading="lazy" />
                <span className="fac-stage-photo-tag" aria-hidden="true">
                  <ZoomIn size={14} />
                </span>
              </button>
            ))}
          </div>

          <div className="fac-stage-footer">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={activeStageIdx === 0}
              onClick={() => setActiveStageIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft size={15} /> Công đoạn trước
            </button>
            <span className="fac-stage-progress">
              Đang xem bước {activeStageIdx + 1} / {PRODUCTION_STAGES.length} — bấm vào ảnh để phóng to
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={activeStageIdx === PRODUCTION_STAGES.length - 1}
              onClick={() => setActiveStageIdx((i) => Math.min(PRODUCTION_STAGES.length - 1, i + 1))}
            >
              Công đoạn tiếp <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: 3 Trụ cột cam kết chất lượng */}
      <section className="fac-section" aria-labelledby="fac-pillars-heading">
        <div className="fac-section-head">
          <div>
            <span className="fac-section-kicker">
              <Award size={14} /> Cam kết chất lượng
            </span>
            <h2 id="fac-pillars-heading" className="serif fac-section-title">
              Giá trị tạo nên uy tín Yến sào DT FOOD
            </h2>
          </div>
        </div>

        <div className="fac-pillars-grid">
          <article className="fac-pillar-card">
            <span className="fac-pillar-icon">
              <Sparkles size={20} />
            </span>
            <h3>Yến sào tuyển chọn Khánh Hòa</h3>
            <p>
              Nguồn tổ yến được sàng lọc kỹ lưỡng, sơ chế thủ công sạch lông và giữ nguyên sợi yến
              tự nhiên, mang đến hương vị thanh mát và giá trị dinh dưỡng cao.
            </p>
          </article>
          <article className="fac-pillar-card">
            <span className="fac-pillar-icon">
              <PackageCheck size={20} />
            </span>
            <h3>Tiệt trùng hiện đại — Không chất bảo quản</h3>
            <p>
              Hũ thủy tinh được siết nắp chân không và hấp tiệt trùng ở nhiệt độ, áp suất tiêu chuẩn
              giúp giữ trọn dưỡng chất mà không cần chất bảo quản nhân tạo.
            </p>
          </article>
          <article className="fac-pillar-card">
            <span className="fac-pillar-icon">
              <Warehouse size={20} />
            </span>
            <h3>Minh bạch &amp; Truy xuất nguồn gốc</h3>
            <p>
              Mỗi lô hàng đều có hồ sơ kiểm nghiệm R&amp;D, tem nhãn công bố rõ ràng và lưu kho theo
              chuẩn FIFO/FEFO trước khi giao tới khách hàng và đối tác.
            </p>
          </article>
        </div>
      </section>

      {/* Section 4: Đón tiếp khách tham quan */}
      <section className="fac-section" aria-labelledby="fac-visitors-heading">
        <div className="fac-section-head">
          <div>
            <span className="fac-section-kicker">
              <Users size={14} /> Minh bạch từ nhà máy đến người tiêu dùng
            </span>
            <h2 id="fac-visitors-heading" className="serif fac-section-title">
              Đón tiếp Đoàn khách &amp; Đối tác Tham quan Nhà máy
            </h2>
            <p className="fac-section-desc">
              DT FOOD luôn mở cửa chào đón các đoàn khách hàng, đại lý phân phối và đối tác đến trực
              tiếp trải nghiệm quy trình sản xuất, kiểm chứng chất lượng và dùng thử sản phẩm ngay
              tại nhà máy Nha Trang.
            </p>
          </div>
        </div>

        <div className="fac-visitors-grid">
          {VISITOR_PHOTOS.map((photo, idx) => (
            <button
              key={photo.file}
              type="button"
              className="fac-visitor-card"
              onClick={() =>
                openLightbox(visitorLightboxImages, idx, 'Khách tham quan & Đối tác tại Nhà máy')
              }
              aria-label={`Phóng to ảnh: ${photo.caption}`}
            >
              <img src={resolveAssetUrl(photo.file)} alt={photo.caption} loading="lazy" />
              <span className="fac-stage-photo-tag" aria-hidden="true">
                <ZoomIn size={14} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section 5: Thông tin liên hệ & CTA */}
      <section className="fac-cta-card" aria-label="Thông tin Nhà máy và liên hệ">
        <div>
          <h2 className="serif fac-cta-title">Trải nghiệm sản phẩm chính hãng từ Nhà máy DT FOOD</h2>
          <p className="fac-cta-desc">
            Quý khách hàng, đại lý và đối tác có nhu cầu tham quan nhà máy hoặc hợp tác phân phối
            vui lòng liên hệ trực tiếp với Công Ty Cổ Phần DT FOOD.
          </p>
          <div className="fac-contact-list">
            <div className="fac-contact-item">
              <MapPin size={16} />
              <span>
                <strong>Nhà máy:</strong> KCN Đắc Lộc, xã Vĩnh Phương, TP. Nha Trang, Tỉnh Khánh Hòa
              </span>
            </div>
            <div className="fac-contact-item">
              <Phone size={16} />
              <span>
                <strong>Hotline:</strong> 0258.222.6999 – 0833.831.183
              </span>
            </div>
            <div className="fac-contact-item">
              <Mail size={16} />
              <span>
                <strong>Email:</strong> info@dtvietnam.com
              </span>
            </div>
          </div>
        </div>

        <div className="fac-cta-actions">
          <Link to="/?danh_muc=1" className="btn btn-primary">
            Khám phá sản phẩm Yến sào <ArrowRight size={15} />
          </Link>
          <Link to="/lien-he" className="btn btn-outline">
            Liên hệ đặt lịch tham quan
          </Link>
          <Link to="/gioi-thieu" className="btn btn-ghost">
            <ArrowLeft size={15} /> Quay lại trang Giới thiệu
          </Link>
        </div>
      </section>

      <ImageLightbox
        open={lightboxState.open}
        images={lightboxState.images}
        initialIndex={lightboxState.index}
        title={lightboxState.title}
        onClose={() => setLightboxState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
