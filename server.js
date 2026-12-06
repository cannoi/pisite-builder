const express = require('express');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbFile = path.join(dataDir, 'pisite.json');

function readData() {
  try {
    if (fs.existsSync(dbFile)) {
      const raw = fs.readFileSync(dbFile, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed.map(site => ({
        ...site,
        template_id: site.template_id || 'saas'
      }));
    }
  } catch (e) {
    console.error('Error reading data file:', e);
  }
  return [
    {
      id: 1,
      title: "Doanh Nghiệp Việt",
      subtitle: "Giải pháp công nghệ và dịch vụ chuyên nghiệp hàng đầu",
      about: "Chúng tôi cung cấp các dịch vụ chất lượng cao giúp tối ưu hóa quy trình kinh doanh và phát triển thương hiệu bền vững.",
      services_json: JSON.stringify([
        { name: "Tư vấn chiến lược", desc: "Định hướng phát triển và tối ưu chi phí." },
        { name: "Phát triển phần mềm", desc: "Giải pháp số hóa doanh nghiệp toàn diện." },
        { name: "Hỗ trợ 24/7", desc: "Đồng hành cùng sự phát triển của bạn mọi lúc." }
      ]),
      contact_email: "contact@doanhnghiep.vn",
      theme_color: "#2563eb",
      template_id: "saas",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];
}

function writeData(sites) {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(sites, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing data file:', e);
  }
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.get('/api/templates', (req, res) => {
    const fullTemplates = [
    {
      id: 'saas',
      name: 'Modern SaaS & Tech',
      category: 'saas',
      desc: 'Giải pháp phần mềm và công nghệ hiện đại tối ưu hóa doanh nghiệp.',
      title: 'Phần Mềm Quản Trị Doanh Nghiệp Thông Minh',
      subtitle: 'Tăng tốc chuyển đổi số với nền tảng SaaS hàng đầu',
      about: 'Chúng tôi cung cấp hệ sinh thái phần mềm SaaS giúp tự động hóa và nâng cao hiệu quả vận hành doanh nghiệp.',
      contact_email: 'contact@saastech.vn',
      theme_color: '#2563eb',
      services_json: JSON.stringify([
        { name: 'Quản lý tự động', desc: 'Tự động hóa mọi quy trình làm việc.' },
        { name: 'Phân tích dữ liệu', desc: 'Báo cáo thông minh thời gian thực.' },
        { name: 'Hỗ trợ 24/7', desc: 'Đội ngũ chuyên gia luôn sẵn sàng đồng hành.' }
      ])
    },
    {
      id: 'portfolio',
      name: 'Minimal Portfolio',
      category: 'portfolio',
      desc: 'Không gian cá nhân tối giản trưng bày các dự án sáng tạo và thiết kế.',
      title: 'Nguyễn Văn A - UI/UX Designer & Developer',
      subtitle: 'Xây dựng trải nghiệm số tinh tế và truyền cảm hứng',
      about: 'Chuyên gia thiết kế và lập trình giao diện với nhiều năm kinh nghiệm tạo ra các sản phẩm số chất lượng.',
      contact_email: 'hello@portfolio.vn',
      theme_color: '#7c3aed',
      services_json: JSON.stringify([
        { name: 'Thiết kế UI/UX', desc: 'Giao diện trực quan và tối ưu trải nghiệm người dùng.' },
        { name: 'Phát triển Frontend', desc: 'Mã nguồn sạch, hiệu suất cao và mượt mà.' },
        { name: 'Tư vấn Thương hiệu', desc: 'Định hình phong cách và bản sắc độc đáo.' }
      ])
    },
    {
      id: 'corporate',
      name: 'Doanh Nghiệp Uy Tín',
      category: 'corporate',
      desc: 'Mẫu chuẩn cho các công ty B2B, tư vấn và dịch vụ chuyên nghiệp.',
      title: 'Tập Đoàn Đầu Tư & Phát Triển Toàn Cầu',
      subtitle: 'Uy tín hàng đầu - Giá trị bền vững - Đối tác tin cậy',
      about: 'Cam kết mang đến chuẩn mực quản trị quốc tế, dịch vụ chuyên nghiệp và hiệu quả vượt trội.',
      contact_email: 'contact@corporate.vn',
      theme_color: '#0f766e',
      services_json: JSON.stringify([
        { name: 'Tư vấn chiến lược', desc: 'Định hướng phát triển và tối ưu chi phí.' },
        { name: 'Quản lý dự án', desc: 'Triển khai chuyên nghiệp đúng tiến độ.' },
        { name: 'Hợp tác đầu tư', desc: 'Kết nối nguồn lực và gia tăng giá trị.' }
      ])
    },
    {
      id: 'restaurant',
      name: 'Nhà Hàng & Ẩm Thực',
      category: 'restaurant',
      desc: 'Không gian ấm cúng, thực đơn phong phú và đặt bàn trực tuyến nhanh chóng.',
      title: 'Ẩm Thực & Cà Phê Việt',
      subtitle: 'Hương vị truyền thống, không gian ấm cúng trọn vẹn',
      about: 'Nơi hội tụ những món ăn ngon miệng, thức uống tươi mới cùng không gian thư giãn tuyệt vời.',
      contact_email: 'booking@amthucviet.vn',
      theme_color: '#d97706',
      services_json: JSON.stringify([
        { name: 'Thực đơn đặc sản', desc: 'Chế biến từ nguyên liệu tươi ngon chọn lọc.' },
        { name: 'Đặt bàn trực tuyến', desc: 'Giữ chỗ nhanh chóng, phục vụ tận tình.' },
        { name: 'Tiệc & Sự kiện', desc: 'Không gian sang trọng cho sinh nhật và liên hoan.' }
      ])
    },
    {
      id: 'ecommerce',
      name: 'Thương Mại Điện Tử',
      category: 'ecommerce',
      desc: 'Cửa hàng trực tuyến năng động với giỏ hàng và danh mục sản phẩm đa dạng.',
      title: 'Cửa Hàng Thời Trang & Phụ Kiện Cao Cấp',
      subtitle: 'Mua sắm thông minh, giao hàng nhanh chóng toàn quốc',
      about: 'Cung cấp các sản phẩm chất lượng cao với xu hướng mới nhất và chính sách bảo hành uy tín.',
      contact_email: 'sales@store.vn',
      theme_color: '#ec4899',
      services_json: JSON.stringify([
        { name: 'Sản phẩm chính hãng', desc: 'Cam kết chất lượng 100% nguyên bản.' },
        { name: 'Giao hàng siêu tốc', desc: 'Nhận hàng nhanh chóng trong 24h.' },
        { name: 'Đổi trả dễ dàng', desc: 'Chính sách hỗ trợ khách hàng tận tâm.' }
      ])
    },
    {
      id: 'agency',
      name: 'Digital Agency',
      category: 'saas',
      desc: 'Đội ngũ sáng tạo cung cấp giải pháp Marketing và truyền thông số.',
      title: 'Digital Marketing & Growth Agency',
      subtitle: 'Bứt phá doanh thu với chiến lược tiếp thị số toàn diện',
      about: 'Chúng tôi giúp thương hiệu của bạn tỏa sáng trên không gian mạng và tiếp cận đúng khách hàng mục tiêu.',
      contact_email: 'contact@agency.vn',
      theme_color: '#4f46e5',
      services_json: JSON.stringify([
        { name: 'SEO & Quảng cáo', desc: 'Tối ưu thứ hạng tìm kiếm và chạy ads hiệu quả.' },
        { name: 'Sản xuất nội dung', desc: 'Sáng tạo content viral và thu hút.' },
        { name: 'Xây dựng thương hiệu', desc: 'Định vị và phát triển hình ảnh doanh nghiệp.' }
      ])
    },
    {
      id: 'education',
      name: 'Giáo Dục & Đào Tạo',
      category: 'corporate',
      desc: 'Nền tảng học tập trực tuyến và trung tâm đào tạo kỹ năng chuyên nghiệp.',
      title: 'Học Viện Công Nghệ & Kỹ Năng Số',
      subtitle: 'Nền tảng học tập tiên tiến cho tương lai vững chắc',
      about: 'Cung cấp các khóa học chất lượng cao từ cơ bản đến nâng cao với giảng viên giàu kinh nghiệm.',
      contact_email: 'academy@edu.vn',
      theme_color: '#0284c7',
      services_json: JSON.stringify([
        { name: 'Khóa học lập trình', desc: 'Học thực chiến cùng chuyên gia đầu ngành.' },
        { name: 'Đào tạo doanh nghiệp', desc: 'Nâng cao năng lực đội ngũ nhân sự.' },
        { name: 'Chứng chỉ quốc tế', desc: 'Xác thực năng lực chuẩn toàn cầu.' }
      ])
    },
    {
      id: 'healthcare',
      name: 'Y Tế & Sức Khỏe',
      category: 'corporate',
      desc: 'Phòng khám và dịch vụ chăm sóc sức khỏe toàn diện, tận tâm.',
      title: 'Phòng Khám Đa Khoa & Chăm Sóc Sức Khỏe',
      subtitle: 'Sức khỏe của bạn là sứ mệnh hàng đầu của chúng tôi',
      about: 'Đội ngũ y bác sĩ tận tâm cùng trang thiết bị y tế hiện đại chuẩn quốc tế.',
      contact_email: 'care@healthcare.vn',
      theme_color: '#059669',
      services_json: JSON.stringify([
        { name: 'Khám tổng quát', desc: 'Tầm soát sức khỏe định kỳ chính xác.' },
        { name: 'Tư vấn trực tuyến', desc: 'Giải đáp thắc mắc y tế 24/7 từ bác sĩ.' },
        { name: 'Dịch vụ tại nhà', desc: 'Chăm sóc sức khỏe tận nơi tiện lợi.' }
      ])
    },
    {
      id: 'realestate',
      name: 'Bất Động Sản',
      category: 'corporate',
      desc: 'Sàn giao dịch và tư vấn đầu tư bất động sản uy tín, minh bạch.',
      title: 'Bất Động Sản & Đầu Tư Thịnh Vượng',
      subtitle: 'Nơi gửi gắm niềm tin, kiến tạo không gian sống hoàn hảo',
      about: 'Chuyên cung cấp các dự án căn hộ, biệt thự và đất nền tiềm năng sinh lời cao.',
      contact_email: 'info@realestate.vn',
      theme_color: '#b45309',
      services_json: JSON.stringify([
        { name: 'Môi giới chuyên nghiệp', desc: 'Hỗ trợ thủ tục pháp lý nhanh chóng.' },
        { name: 'Định giá tài sản', desc: 'Phân tích thị trường chính xác minh bạch.' },
        { name: 'Tư vấn đầu tư', desc: 'Danh mục sinh lời cao và an toàn.' }
      ])
    },
    {
      id: 'travel',
      name: 'Du Lịch & Khám Phá',
      category: 'landing',
      desc: 'Công ty lữ hành tổ chức tour du lịch trong nước và quốc tế hấp dẫn.',
      title: 'Khám Phá Thế Giới Cùng TravelHub',
      subtitle: 'Trải nghiệm hành trình tuyệt vời và đáng nhớ nhất',
      about: 'Chuyên tổ chức các tour du lịch độc đáo, chất lượng cao với giá tốt nhất.',
      contact_email: 'tour@travelhub.vn',
      theme_color: '#0d9488',
      services_json: JSON.stringify([
        { name: 'Tour trong nước & quốc tế', desc: 'Lịch trình phong phú và đa dạng.' },
        { name: 'Đặt vé & khách sạn', desc: 'Dịch vụ trọn gói tiện lợi và tiết kiệm.' },
        { name: 'Hướng dẫn viên', desc: 'Đội ngũ chuyên nghiệp, am hiểu văn hóa.' }
      ])
    },
    {
      id: 'fitness',
      name: 'Gym & Thể Hình',
      category: 'landing',
      desc: 'Phòng tập thể hình hiện đại, huấn luyện viên chuyên nghiệp.',
      title: 'PowerFit Gym & Fitness Center',
      subtitle: 'Kiến tạo vóc mạnh khỏe, nâng tầm thể lực',
      about: 'Hệ thống phòng tập đẳng cấp trang bị máy móc tối tân cùng HLV tận tâm.',
      contact_email: 'fit@powerfit.vn',
      theme_color: '#dc2626',
      services_json: JSON.stringify([
        { name: 'Tập luyện 1 kèm 1', desc: 'Lộ trình cá nhân hóa đạt hiệu quả tối đa.' },
        { name: 'Yoga & Group X', desc: 'Lớp học đa dạng năng động mỗi ngày.' },
        { name: 'Tư vấn dinh dưỡng', desc: 'Thực đơn khoa học phù hợp thể trạng.' }
      ])
    },
    {
      id: 'blog',
      name: 'Blog & Tin Tức',
      category: 'portfolio',
      desc: 'Trang chia sẻ kiến thức, bài viết chuyên sâu và tin tức cập nhật.',
      title: 'Tech & Life Insights Blog',
      subtitle: 'Chia sẻ kiến thức công nghệ và cuộc sống hiện đại',
      about: 'Nơi tổng hợp các bài viết chất lượng cao về công nghệ, xu hướng và kỹ năng phát triển bản thân.',
      contact_email: 'editor@bloginsights.vn',
      theme_color: '#475569',
      services_json: JSON.stringify([
        { name: 'Bài viết chuyên sâu', desc: 'Phân tích xu hướng công nghệ mới nhất.' },
        { name: 'Bản tin hàng tuần', desc: 'Tổng hợp thông tin hữu ích gửi tận hộp thư.' },
        { name: 'Góc chia sẻ', desc: 'Cộng đồng trao đổi kiến thức bổ ích.' }
      ])
    },
    {
      id: 'crypto',
      name: 'Web3 & Crypto',
      category: 'saas',
      desc: 'Nền tảng blockchain, tiền điện tử và giải pháp tài chính phi tập trung.',
      title: 'NextGen Blockchain & Web3 Platform',
      subtitle: 'Kỷ nguyên tài chính phi tập trung và công nghệ chuỗi khối',
      about: 'Cung cấp hạ tầng và giải pháp công nghệ Web3 an toàn, bảo mật và tốc độ cao.',
      contact_email: 'node@web3.io',
      theme_color: '#8b5cf6',
      services_json: JSON.stringify([
        { name: 'Smart Contract', desc: 'Phát triển và kiểm tra hợp đồng thông minh.' },
        { name: 'Ví phi tập trung', desc: 'Quản lý tài sản số an toàn tuyệt đối.' },
        { name: 'Tư vấn Tokenomics', desc: 'Thiết kế mô hình kinh tế tiền mã hóa.' }
      ])
    },
    {
      id: 'event',
      name: 'Sự Kiện & Hội Thảo',
      category: 'landing',
      desc: 'Tổ chức sự kiện chuyên nghiệp, hội nghị khách hàng và workshop.',
      title: 'Grand Event & Conference Organizer',
      subtitle: 'Tổ chức sự kiện đẳng cấp, ấn tượng và thành công',
      about: 'Chuyên thiết kế và vận hành các sự kiện quy mô lớn với ý tưởng sáng tạo độc đáo.',
      contact_email: 'event@grandevent.vn',
      theme_color: '#c026d3',
      services_json: JSON.stringify([
        { name: 'Lên ý tưởng kịch bản', desc: 'Sáng tạo nội dung và chủ đề ấn tượng.' },
        { name: 'Thiết kế sân khấu', desc: 'Âm thanh, ánh sáng và không gian hoành tráng.' },
        { name: 'Vận hành sự kiện', desc: 'Quản lý trọn gói chuyên nghiệp từng chi tiết.' }
      ])
    },
    {
      id: 'podcast',
      name: 'Podcast & Audio',
      category: 'portfolio',
      desc: 'Trang phát thanh âm thanh, talkshow và chia sẻ câu chuyện truyền cảm hứng.',
      title: 'Voices of Tomorrow Podcast',
      subtitle: 'Lắng nghe những câu chuyện truyền cảm hứng mỗi ngày',
      about: 'Kênh podcast hàng đầu chia sẻ góc nhìn đa chiều về kinh doanh, công nghệ và nghệ thuật sống.',
      contact_email: 'pod@voices.vn',
      theme_color: '#ea580c',
      services_json: JSON.stringify([
        { name: 'Phát sóng hàng tuần', desc: 'Các tập podcast mới nhất đầy hấp dẫn.' },
        { name: 'Khách mời chuyên gia', desc: 'Trò chuyện cùng các nhân vật uy tín.' },
        { name: 'Cộng đồng thính giả', desc: 'Giao lưu và thảo luận chủ đề yêu thích.' }
      ])
    },
    {
      id: 'photography',
      name: 'Nhiếp Ảnh Gia',
      category: 'portfolio',
      desc: 'Album ảnh nghệ thuật, chân dung và dịch vụ chụp ảnh sự kiện.',
      title: 'Aperture Studio - Nhiếp Ảnh Nghệ Thuật',
      subtitle: 'Lưu giữ khoảnh khắc hoàn hảo của cuộc sống',
      about: 'Chuyên cung cấp dịch vụ chụp ảnh nghệ thuật, chân dung, thương mại và sự kiện chuyên nghiệp.',
      contact_email: 'photo@aperture.vn',
      theme_color: '#334155',
      services_json: JSON.stringify([
        { name: 'Chụp ảnh chân dung', desc: 'Tôn vinh thần thái và vẻ đẹp tự nhiên.' },
        { name: 'Nhiếp ảnh thương mại', desc: 'Hình ảnh sản phẩm sắc nét, thu hút khách hàng.' },
        { name: 'Sự kiện & Cưới hỏi', desc: 'Ghi lại trọn vẹn những kỷ niệm trọng đại.' }
      ])
    },
    {
      id: 'legal',
      name: 'Luật Sư & Tư Vấn',
      category: 'corporate',
      desc: 'Văn phòng luật sư tư vấn pháp lý doanh nghiệp và dân sự uy tín.',
      title: 'JurisLaw - Văn Phòng Luật Sư & Tư Vấn Pháp Lý',
      subtitle: 'Bảo vệ quyền lợi hợp pháp và đồng hành pháp lý vững chắc',
      about: 'Cung cấp dịch vụ tư vấn luật doanh nghiệp, tranh tụng và giải quyết tranh chấp hiệu quả.',
      contact_email: 'legal@jurislaw.vn',
      theme_color: '#1e3a8a',
      services_json: JSON.stringify([
        { name: 'Tư vấn doanh nghiệp', desc: 'Hỗ trợ pháp chế thường xuyên và hợp đồng.' },
        { name: 'Giải quyết tranh chấp', desc: 'Đại diện tố tụng và bảo vệ quyền lợi tối đa.' },
        { name: 'Tư vấn dân sự', desc: 'Hỗ trợ pháp lý các vấn đề cá nhân và gia đình.' }
      ])
    },
    {
      id: 'nonprofit',
      name: 'Tổ Chức Từ Thiện',
      category: 'landing',
      desc: 'Quỹ từ thiện, dự án cộng đồng và kết nối các nhà hảo tâm.',
      title: 'Quỹ Thiện Nguyện Hy Vọng Xanh',
      subtitle: 'Lan tỏa yêu thương, kết nối những tấm lòng nhân ái',
      about: 'Thực hiện các chương trình thiện nguyện, hỗ trợ trẻ em nghèo và hoàn cảnh khó khăn.',
      contact_email: 'donate@hyvongxanh.org',
      theme_color: '#16a34a',
      services_json: JSON.stringify([
        { name: 'Chương trình vì cộng đồng', desc: 'Hỗ trợ lương thực, y tế vùng sâu vùng xa.' },
        { name: 'Quỹ học bổng', desc: 'Nâng bước em tới trường cho học sinh hiếu học.' },
        { name: 'Đồng hành thiện nguyện', desc: 'Kết nối các mạnh thường quân và tình nguyện viên.' }
      ])
    },
    {
      id: 'bakery',
      name: 'Tiệm Bánh & Đồ Ngọt',
      category: 'restaurant',
      desc: 'Tiệm bánh ngọt nghệ thuật, bánh kem sinh nhật và bánh mì tươi mỗi ngày.',
      title: 'SweetArt Bakery & Cafe',
      subtitle: 'Hương vị ngọt ngào đong đầy yêu thương',
      about: 'Chuyên cung cấp các loại bánh ngọt tươi ngon, bánh kem thiết kế riêng cho mọi dịp đặc biệt.',
      contact_email: 'cake@sweetart.vn',
      theme_color: '#db2777',
      services_json: JSON.stringify([
        { name: 'Bánh kem sinh nhật', desc: 'Thiết kế theo yêu cầu, tươi ngon và đẹp mắt.' },
        { name: 'Bánh mì tươi mỗi ngày', desc: 'Nướng mới liên tục đảm bảo chất lượng.' },
        { name: 'Tiệc trà chiều', desc: 'Không gian thưởng thức bánh ngọt thư giãn.' }
      ])
    },
    {
      id: 'mechanic',
      name: 'Dịch Vụ Sửa Chữa',
      category: 'corporate',
      desc: 'Trung tâm sửa chữa, bảo dưỡng xe máy và thiết bị máy móc uy tín.',
      title: 'Trạm Sửa Chữa & Bảo Dưỡng Cơ Khí Pro',
      subtitle: 'Chẩn đoán chính xác - Sửa chữa nhanh chóng - Phụ tùng chính hãng',
      about: 'Cung cấp dịch vụ sửa chữa chuyên sâu, thay thế linh kiện chính hãng với đội ngũ thợ lành nghề.',
      contact_email: 'service@mechanicpro.vn',
      theme_color: '#65a30d',
      services_json: JSON.stringify([
        { name: 'Bảo dưỡng định kỳ', desc: 'Kiểm tra toàn diện và bảo trì máy móc.' },
        { name: 'Thay thế linh kiện', desc: 'Phụ tùng chính hãng cam kết chất lượng.' },
        { name: 'Cứu hộ khẩn cấp', desc: 'Hỗ trợ khắc phục sự cố tận nơi nhanh chóng.' }
      ])
    },
    {
      id: 'cleaning',
      name: 'Dịch Vụ Vệ Sinh',
      category: 'corporate',
      desc: 'Dịch vụ vệ sinh công nghiệp, dọn dẹp nhà cửa và văn phòng chuyên nghiệp.',
      title: 'CleanHome - Dịch Vụ Vệ Sinh Chuyên Nghiệp',
      subtitle: 'Không gian sạch sẽ, trong lành cho ngôi nhà của bạn',
      about: 'Cung cấp giải pháp vệ sinh tổng thể cho nhà ở, văn phòng và công trình sau xây dựng.',
      contact_email: 'clean@cleanhome.vn',
      theme_color: '#0284c7',
      services_json: JSON.stringify([
        { name: 'Vệ sinh nhà ở định kỳ', desc: 'Làm sạch toàn diện từ phòng khách đến bếp.' },
        { name: 'Vệ sinh văn phòng', desc: 'Không gian làm việc sạch thoáng, chuyên nghiệp.' },
        { name: 'Giặt ghế sofa & thảm', desc: 'Công nghệ giặt hơi nước diệt khuẩn tận gốc.' }
      ])
    },
    {
      id: 'petshop',
      name: 'Thú Cưng & Pet Shop',
      category: 'ecommerce',
      desc: 'Cửa hàng thức ăn, phụ kiện và dịch vụ chăm sóc thú cưng tận tâm.',
      title: 'Paws & Claws Pet Care Center',
      subtitle: 'Thiên đường mua sắm và chăm sóc thú cưng yêu quý',
      about: 'Cung cấp đầy đủ thức ăn, đồ chơi, dịch vụ spa cắt tỉa lông cho chó mèo.',
      contact_email: 'pet@pawsclaws.vn',
      theme_color: '#f59e0b',
      services_json: JSON.stringify([
        { name: 'Spa & Grooming', desc: 'Tắm rửa, cắt tỉa tạo kiểu lông thời trang.' },
        { name: 'Thức ăn dinh dưỡng', desc: 'Sản phẩm chính hãng chất lượng cao.' },
        { name: 'Khách sạn thú cưng', desc: 'Nơi lưu trú an toàn khi bạn vắng nhà.' }
      ])
    },
    {
      id: 'wedding',
      name: 'Đám Cưới & Hỷ Sự',
      category: 'landing',
      desc: 'Dịch vụ lập kế hoạch cưới, trang trí tiệc cưới và chụp ảnh đôi.',
      title: 'Forever Love Wedding Planner',
      subtitle: 'Hiện thực hóa ngày trọng đại trong mơ của bạn',
      about: 'Chuyên tư vấn, thiết kế và tổ chức tiệc cưới trọn gói sang trọng và lãng mạn.',
      contact_email: 'wedding@foreverlove.vn',
      theme_color: '#f43f5e',
      services_json: JSON.stringify([
        { name: 'Tổ chức tiệc cưới trọn gói', desc: 'Lên ý tưởng và điều phối toàn bộ chương trình.' },
        { name: 'Trang trí hoa tươi', desc: 'Không gian lãng mạn theo phong cách riêng.' },
        { name: 'Quay phim chụp hình', desc: 'Lưu giữ những khoảnh khắc hạnh phúc nhất.' }
      ])
    },
    {
      id: 'gardening',
      name: 'Cây Xanh & Cảnh Quan',
      category: 'corporate',
      desc: 'Thiết kế thi công sân vườn, tiểu cảnh và cung cấp cây cảnh văn phòng.',
      title: 'GreenSpace - Thiết Kế Cảnh Quan & Cây Xanh',
      subtitle: 'Mang thiên nhiên xanh mát vào không gian sống của bạn',
      about: 'Chuyên thiết kế thi công sân vườn biệt thự, cảnh quan đô thị và cung cấp cây cảnh.',
      contact_email: 'garden@greenspace.vn',
      theme_color: '#15803d',
      services_json: JSON.stringify([
        { name: 'Thiết kế sân vườn', desc: 'Ý tưởng sáng tạo hài hòa phong thủy.' },
        { name: 'Thi công cảnh quan', desc: 'Trồng cây, lắp đặt hệ thống tưới tự động.' },
        { name: 'Cho thuê cây văn phòng', desc: 'Tạo không gian làm việc xanh tươi, thư giãn.' }
      ])
    },
    {
      id: 'logistics',
      name: 'Vận Tải & Logistics',
      category: 'corporate',
      desc: 'Dịch vụ vận chuyển hàng hóa, kho bãi và logistics toàn quốc.',
      title: 'FastShip Logistics & Supply Chain',
      subtitle: 'Vận chuyển nhanh chóng - An toàn tuyệt đối - Tiết kiệm tối ưu',
      about: 'Hệ thống vận tải hiện đại kết nối các tỉnh thành với mạng lưới kho bãi rộng khắp.',
      contact_email: 'logistics@fastship.vn',
      theme_color: '#1d4ed8',
      services_json: JSON.stringify([
        { name: 'Vận chuyển nội địa', desc: 'Giao hàng nhanh chóng bằng đường bộ và hàng không.' },
        { name: 'Quản lý kho bãi', desc: 'Hệ thống kho lưu trữ đạt chuẩn quốc tế.' },
        { name: 'Dịch vụ fulfillment', desc: 'Đóng gói và vận chuyển đơn hàng thương mại điện tử.' }
      ])
    },
    {
      id: 'gaming',
      name: 'Gaming & Esports',
      category: 'saas',
      desc: 'Cộng đồng game thủ, tổ chức giải đấu esports và thiết bị chơi game.',
      title: 'Nexus Esports & Gaming Arena',
      subtitle: 'Sân chơi đỉnh cao dành cho cộng đồng game thủ chuyên nghiệp',
      about: 'Tổ chức các giải đấu esports quy mô, cung cấp thiết bị gaming gear cấu hình khủng.',
      contact_email: 'esports@nexusgaming.vn',
      theme_color: '#9333ea',
      services_json: JSON.stringify([
        { name: 'Tổ chức giải đấu', desc: 'Sân thi đấu chuyên nghiệp giải thưởng hấp dẫn.' },
        { name: 'Trải nghiệm PC Gaming', desc: 'Cấu hình đỉnh cao, mượt mà mọi tựa game.' },
        { name: 'Cộng đồng game thủ', desc: 'Giao lưu và chia sẻ kinh nghiệm thi đấu.' }
      ])
    },
    {
      id: 'architecture',
      name: 'Kiến Trúc & Xây Dựng',
      category: 'corporate',
      desc: 'Công ty thiết kế kiến trúc, xây dựng nhà ở và công trình dân dụng.',
      title: 'ArchDesign - Kiến Trúc & Xây Dựng Hiện Đại',
      subtitle: 'Kiến tạo không gian sống bền vững và tinh tế',
      about: 'Chuyên thiết kế kiến trúc nội ngoại thất và thi công xây dựng công trình chất lượng cao.',
      contact_email: 'arch@archdesign.vn',
      theme_color: '#78716c',
      services_json: JSON.stringify([
        { name: 'Thiết kế kiến trúc', desc: 'Bản vẽ sáng tạo tối ưu công năng sử dụng.' },
        { name: 'Thi công xây dựng', desc: 'Đảm bảo kỹ thuật, mỹ thuật và tiến độ.' },
        { name: 'Thiết kế nội thất', desc: 'Không gian sống sang trọng và tiện nghi.' }
      ])
    },
    {
      id: 'accounting',
      name: 'Kế Toán & Kiểm Toán',
      category: 'corporate',
      desc: 'Dịch vụ kế toán thuế, kiểm toán và tư vấn tài chính doanh nghiệp.',
      title: 'TaxPro - Dịch Vụ Kế Toán & Tư Vấn Thuế',
      subtitle: 'Giải pháp tài chính minh bạch và tối ưu cho doanh nghiệp',
      about: 'Cung cấp dịch vụ kế toán trọn gói, quyết toán thuế và tư vấn tài chính chuyên sâu.',
      contact_email: 'tax@taxpro.vn',
      theme_color: '#0f766e',
      services_json: JSON.stringify([
        { name: 'Kế toán trọn gói', desc: 'Báo cáo thuế chính xác đúng hạn.' },
        { name: 'Kiểm toán báo cáo tài chính', desc: 'Đảm bảo tính minh bạch và tuân thủ pháp luật.' },
        { name: 'Tư vấn tài chính', desc: 'Tối ưu hóa chi phí và nghĩa vụ thuế.' }
      ])
    },
    {
      id: 'spa',
      name: 'Spa & Làm Đẹp',
      category: 'restaurant',
      desc: 'Viện thẩm mỹ, chăm sóc da, massage thư giãn và làm đẹp cao cấp.',
      title: 'Lumiere Luxury Spa & Wellness',
      subtitle: 'Tận hưởng phút giây thư giãn và tôn vinh vẻ đẹp tự nhiên',
      about: 'Không gian spa đẳng cấp cùng các liệu trình chăm sóc da và cơ thể chuyên sâu.',
      contact_email: 'spa@lumiere.vn',
      theme_color: '#f472b6',
      services_json: JSON.stringify([
        { name: 'Chăm sóc da chuyên sâu', desc: 'Liệu trình trẻ hóa và dưỡng trắng an toàn.' },
        { name: 'Massage trị liệu', desc: 'Thư giãn cơ thể, xua tan căng thẳng mệt mỏi.' },
        { name: 'Tắm trắng & Body', desc: 'Nuôi làn da mịn màng rạng rỡ.' }
      ])
    },
    {
      id: 'security',
      name: 'Bảo Mật & An Ninh',
      category: 'saas',
      desc: 'Giải pháp an ninh mạng, bảo mật dữ liệu và phòng thủ hệ thống CNTT.',
      title: 'CyberShield - Giải Pháp Bảo Mật Doanh Nghiệp',
      subtitle: 'Bảo vệ tài sản số và dữ liệu tối quan trọng của bạn',
      about: 'Chuyên cung cấp dịch vụ kiểm tra bảo mật, mã hóa dữ liệu và phòng chống tấn công mạng.',
      contact_email: 'sec@cybershield.vn',
      theme_color: '#0f172a',
      services_json: JSON.stringify([
        { name: 'Kiểm tra lỗ hổng', desc: 'Đánh giá an ninh hệ thống toàn diện.' },
        { name: 'Bảo mật đám mây', desc: 'Bảo vệ hạ tầng cloud an toàn tuyệt đối.' },
        { name: 'Đào tạo nhận thức bảo mật', desc: 'Nâng cao kỹ năng phòng thủ cho nhân sự.' }
      ])
    },
    {
      id: 'consulting',
      name: 'Tư Vấn Doanh Nghiệp',
      category: 'corporate',
      desc: 'Tư vấn quản trị, tái cấu trúc và phát triển kinh doanh chiến lược.',
      title: 'Business Growth Consulting Hub',
      subtitle: 'Đồng hành cùng chiến lược tăng trưởng bền vững',
      about: 'Cung cấp giải pháp tư vấn quản trị vận hành, tối ưu hóa doanh nghiệp và mở rộng thị trường.',
      contact_email: 'consult@growth.vn',
      theme_color: '#2563eb',
      services_json: JSON.stringify([
        { name: 'Tái cấu trúc doanh nghiệp', desc: 'Sắp xếp lại bộ máy vận hành tinh gọn hiệu quả.' },
        { name: 'Chiến lược mở rộng', desc: 'Hoạch định đường hướng phát triển thị trường mới.' },
        { name: 'Đào tạo quản lý', desc: 'Nâng cao năng lực lãnh đạo cấp trung và cao cấp.' }
      ])
    },
    {
      id: 'iot',
      name: 'IoT & Phần Hứng',
      category: 'saas',
      desc: 'Giải pháp Internet vạn vật, cảm biến thông minh và tự động hóa nhà máy.',
      title: 'SmartIoT - Công Nghệ Kết Nối Vạn Vật',
      subtitle: 'Số hóa thế giới vật lý với hệ thống IoT thông minh',
      about: 'Chuyên nghiên cứu và phát triển phần cứng IoT, cảm biến thông minh cho công nghiệp và đời sống.',
      contact_email: 'iot@smartiot.vn',
      theme_color: '#0284c7',
      services_json: JSON.stringify([
        { name: 'Thiết kế phần cứng', desc: 'Bo mạch tùy chỉnh theo yêu cầu ứng dụng.' },
        { name: 'Phần mềm nhúng', desc: 'Lập trình firmware tối ưu và ổn định.' },
        { name: 'Hệ thống giám sát', desc: 'Theo dõi dữ liệu cảm biến thời gian thực.' }
      ])
    },
    {
      id: 'solar',
      name: 'Năng Lượng Sạch',
      category: 'corporate',
      desc: 'Giải pháp điện mặt trời, năng lượng tái tạo cho gia đình và nhà xưởng.',
      title: 'EcoSolar - Năng Lượng Xanh Bền Vững',
      subtitle: 'Khai thác năng lượng mặt trời cho tương lai sáng ngời',
      about: 'Chuyên cung cấp và lắp đặt hệ thống điện mặt trời áp mái chất lượng cao, tiết kiệm chi phí.',
      contact_email: 'solar@ecosolar.vn',
      theme_color: '#ca8a04',
      services_json: JSON.stringify([
        { name: 'Điện mặt trời gia đình', desc: 'Giảm hóa đơn tiền điện tối đa.' },
        { name: 'Hệ thống công nghiệp', desc: 'Giải pháp năng lượng xanh cho nhà máy.' },
        { name: 'Bảo trì định kỳ', desc: 'Đảm bảo hiệu suất phát điện luôn tối ưu.' }
      ])
    },
    {
      id: 'fashion',
      name: 'Thời Trang Cao Cấp',
      category: 'ecommerce',
      desc: 'Thương hiệu thời trang thiết kế độc quyền, sang trọng và lịch lãm.',
      title: 'Aura Haute Couture Fashion',
      subtitle: 'Tuyên ngôn phong cách thời trang đẳng cấp',
      about: 'Sáng tạo những bộ sưu tập thời trang cao cấp mang dấu ấn cá nhân tinh tế và sang trọng.',
      contact_email: 'style@aura.vn',
      theme_color: '#e11d48',
      services_json: JSON.stringify([
        { name: 'May đo cao cấp', desc: 'Thiết kế độc quyền vừa vặn hoàn hảo.' },
        { name: 'Bộ sưu tập mùa mới', desc: 'Xu hướng thời trang cập nhật liên tục.' },
        { name: 'Phụ kiện thời trang', desc: 'Túi xách, giày dép và trang sức tinh xảo.' }
      ])
    },
    {
      id: 'music',
      name: 'Âm Nhạc & Biểu Diễn',
      category: 'portfolio',
      desc: 'Hãng thu âm, nghệ sĩ biểu diễn và tổ chức hòa nhạc chuyên nghiệp.',
      title: 'Harmony Music Production & Artist Hub',
      subtitle: 'Lan tỏa giai điệu cảm xúc đến mọi tâm hồn',
      about: 'Sản xuất âm nhạc, quản lý nghệ sĩ và tổ chức các buổi biểu diễn âm nhạc chất lượng.',
      contact_email: 'music@harmony.vn',
      theme_color: '#7c3aed',
      services_json: JSON.stringify([
        { name: 'Sản xuất âm nhạc', desc: 'Thu âm, hòa âm phối khí chuyên nghiệp.' },
        { name: 'Quản lý nghệ sĩ', desc: 'Định hướng phát triển sự nghiệp âm nhạc.' },
        { name: 'Tổ chức hòa nhạc', desc: 'Sự kiện âm nhạc sống động và cảm xúc.' }
      ])
    },
    {
      id: 'art',
      name: 'Nghệ Thuật Đương Đại',
      category: 'portfolio',
      desc: 'Phòng trưng bày tranh, triển lãm nghệ thuật và tôn vinh sáng tạo.',
      title: 'Canvas Contemporary Art Gallery',
      subtitle: 'Không gian trưng bày nghệ thuật đương đại đặc sắc',
      about: 'Nơi hội tụ các tác phẩm hội họa, điêu khắc và nghệ sĩ tài năng trong và ngoài nước.',
      contact_email: 'art@canvasgallery.vn',
      theme_color: '#9333ea',
      services_json: JSON.stringify([
        { name: 'Triển lãm nghệ thuật', desc: 'Trưng bày các bộ sưu tập tác phẩm độc đáo.' },
        { name: 'Mua bán tác phẩm', desc: 'Kết nối nhà sưu tập và nghệ sĩ.' },
        { name: 'Không gian workshop', desc: 'Trải nghiệm thực hành vẽ tranh và điêu khắc.' }
      ])
    },
    {
      id: 'caterer',
      name: 'Dịch Vụ Tiệc Cưới',
      category: 'restaurant',
      desc: 'Dịch vụ nấu tiệc lưu động, tiệc hội nghị và sự kiện cao cấp tận nơi.',
      title: 'Gourmet Catering & Party Services',
      subtitle: 'Đại tiệc hoàn hảo cho mọi sự kiện của bạn',
      about: 'Chuyên cung cấp dịch vụ nấu tiệc trọn gói với thực đơn phong phú và phong cách phục vụ chu đáo.',
      contact_email: 'party@gourmet.vn',
      theme_color: '#d97706',
      services_json: JSON.stringify([
        { name: 'Tiệc cưới lưu động', desc: 'Set menu sang trọng phục vụ tại gia đình.' },
        { name: 'Tiệc buffet hội nghị', desc: 'Thực đơn Á - Âu đa dạng, phong phú.' },
        { name: 'Trọn gói thiết bị', desc: 'Bàn ghế, nhà bạt và trang trí chuyên nghiệp.' }
      ])
    },
    {
      id: 'coaching',
      name: 'Life Coach & Đào Tạo',
      category: 'landing',
      desc: 'Huấn luyện phát triển bản thân, kỹ năng lãnh đạo và định hướng sự nghiệp.',
      title: 'Apex Life Coaching & Leadership',
      subtitle: 'Đánh thức tiềm năng bên trong bạn để vươn tới thành công',
      about: 'Cung cấp các chương trình coaching cá nhân hóa giúp bạn vượt qua giới hạn và đạt mục tiêu.',
      contact_email: 'coach@apex.vn',
      theme_color: '#0d9488',
      services_json: JSON.stringify([
        { name: 'Coaching 1 kèm 1', desc: 'Đồng hành giải quyết vấn đề cá nhân và sự nghiệp.' },
        { name: 'Workshop kỹ năng', desc: 'Đào tạo kỹ năng mềm và tư duy lãnh đạo.' },
        { name: 'Định hướng mục tiêu', desc: 'Xây dựng bản đồ thành công rõ ràng.' }
      ])
    },
    {
      id: 'interior',
      name: 'Thiết Kế Nội Thất',
      category: 'corporate',
      desc: 'Thiết kế và thi công nội thất căn hộ, biệt thự và văn phòng sang trọng.',
      title: 'Vogue Interior Design & Decor',
      subtitle: 'Tôn vinh không gian sống tinh tế và đẳng cấp',
      about: 'Chuyên thiết kế nội thất đa phong cách với xưởng sản xuất trực tiếp đảm bảo chất lượng.',
      contact_email: 'design@vogueinterior.vn',
      theme_color: '#854d0e',
      services_json: JSON.stringify([
        { name: 'Thiết kế 3D nội thất', desc: 'Mô phỏng không gian sống chân thực.' },
        { name: 'Thi công sản xuất', desc: 'Xưởng mộc trực tiếp tối ưu chi phí.' },
        { name: 'Trang trí hoàn thiện', desc: 'Lựa chọn vật dụng decor hài hòa.' }
      ])
    },
    {
      id: 'hr',
      name: 'Tuyển Dụng & Nhân Sự',
      category: 'corporate',
      desc: 'Dịch vụ headhunter, tuyển dụng nhân sự cấp cao và tư vấn nhân sự.',
      title: 'TalentHunt - Giải Pháp Nhân Sự Toàn Diện',
      subtitle: 'Kết nối nhân tài xuất sắc với doanh nghiệp hàng đầu',
      about: 'Chuyên cung cấp dịch vụ săn đầu người, tuyển dụng nhân sự và quản trị nguồn nhân lực.',
      contact_email: 'hr@talenthunt.vn',
      theme_color: '#4338ca',
      services_json: JSON.stringify([
        { name: 'Săn đầu người (Headhunter)', desc: 'Tìm kiếm nhân sự quản lý cấp cao.' },
        { name: 'Tuyển dụng khối lượng lớn', desc: 'Cung ứng nhân sự nhanh chóng cho nhà máy.' },
        { name: 'Tư vấn nhân sự', desc: 'Xây dựng chính sách lương thưởng và đãi ngộ.' }
      ])
    },
    {
      id: 'insurance',
      name: 'Bảo Hiểm Tài Chính',
      category: 'corporate',
      desc: 'Tư vấn giải pháp bảo hiểm nhân thọ, sức khỏe và tài chính an tâm.',
      title: 'SecureLife Insurance & Financial Advisory',
      subtitle: 'Bảo vệ tương lai tài chính vững chãi cho gia đình bạn',
      about: 'Cung cấp các gói bảo hiểm toàn diện giúp bạn an tâm trước mọi rủi ro trong cuộc sống.',
      contact_email: 'insurance@securelife.vn',
      theme_color: '#1e40af',
      services_json: JSON.stringify([
        { name: 'Bảo hiểm nhân thọ', desc: 'Bảo vệ tài chính và tích lũy tương lai.' },
        { name: 'Bảo hiểm sức khỏe', desc: 'Chi trả viện phí tại hệ thống bệnh viện lớn.' },
        { name: 'Tư vấn đầu tư', desc: 'Quản lý tài sản an toàn và sinh lời.' }
      ])
    },
    {
      id: 'startup',
      name: 'Startup Công Nghệ',
      category: 'saas',
      desc: 'Vườn ươm khởi nghiệp, gọi vốn và phát triển sản phẩm công nghệ.',
      title: 'VentureLab - Vườn Ươm Khởi Nghiệp Công Nghệ',
      subtitle: 'Biến ý tưởng sáng tạo thành kỳ lân công nghệ tương lai',
      about: 'Hỗ trợ các startup công nghệ về vốn, cố vấn chiến lược và hạ tầng phát triển.',
      contact_email: 'hello@venturelab.vn',
      theme_color: '#3b82f6',
      services_json: JSON.stringify([
        { name: 'Ươm mỗ khởi nghiệp', desc: 'Cung cấp không gian làm việc và cố vấn.' },
        { name: 'Kết nối quỹ đầu tư', desc: 'Hỗ trợ gọi vốn vòng seed và series A.' },
        { name: 'Phát triển MVP', desc: 'Xây dựng sản phẩm mẫu thử nghiệm nhanh chóng.' }
      ])
    },
    {
      id: 'freelance',
      name: 'Freelancer Hub',
      category: 'portfolio',
      desc: 'Cộng đồng và hồ sơ năng lực dành cho cộng đồng freelancer tự do.',
      title: 'FreelancerPro - Mạng Lưới Chuyên Gia Độc Lập',
      subtitle: 'Kết nối dự án chất lượng với chuyên gia tài năng',
      about: 'Nơi quy tụ các lập trình viên, thiết kế, writer và marketer tự do chuyên nghiệp.',
      contact_email: 'hub@freelancepro.vn',
      theme_color: '#6366f1',
      services_json: JSON.stringify([
        { name: 'Tìm kiếm việc làm', desc: 'Nhận dự án đa dạng thu nhập hấp dẫn.' },
        { name: 'Xây dựng hồ sơ', desc: 'Trưng bày portfolio cá nhân ấn tượng.' },
        { name: 'Thanh toán đảm bảo', desc: 'Hệ thống giao dịch an toàn và minh bạch.' }
      ])
    },
    {
      id: 'community',
      name: 'Cộng Đồng Sáng Tạo',
      category: 'portfolio',
      desc: 'Không gian kết nối những người đam mê sáng tạo, chia sẻ kiến thức.',
      title: 'CreatorSphere - Cộng Đồng Sáng Tạo Số',
      subtitle: 'Nơi hội tụ những bộ óc sáng tạo và đam mê học hỏi',
      about: 'Tổ chức các hoạt động giao lưu, workshop và chia sẻ tài nguyên cho nhà sáng tạo.',
      contact_email: 'join@creatorsphere.vn',
      theme_color: '#10b981',
      services_json: JSON.stringify([
        { name: 'Sự kiện giao lưu', desc: 'Gặp gỡ các nhà sáng tạo hàng đầu.' },
        { name: 'Kho tài nguyên mở', desc: 'Chia sẻ template, công cụ và tài liệu học tập.' },
        { name: 'Dự án chung', desc: 'Cùng nhau hợp tác thực hiện các ý tưởng lớn.' }
      ])
    },
    {
      id: 'manufacturing',
      name: 'Sản Xuất Công Nghiệp',
      category: 'corporate',
      desc: 'Nhà máy sản xuất, gia công cơ khí và cung cấp linh kiện công nghiệp.',
      title: 'InduMfg - Giải Pháp Sản Xuất Công Nghiệp',
      subtitle: 'Chất lượng chuẩn xác - Công nghệ tiên tiến - Sản xuất quy mô lớn',
      about: 'Chuyên gia công cơ khí chính xác và sản xuất linh kiện công nghiệp đáp ứng tiêu chuẩn xuất khẩu.',
      contact_email: 'mfg@indumfg.vn',
      theme_color: '#374151',
      services_json: JSON.stringify([
        { name: 'Gia công CNC chính xác', desc: 'Sản xuất linh kiện dung sai cực thấp.' },
        { name: 'Đúc & Ép nhựa', desc: 'Sản xuất vỏ hộp và chi tiết nhựa công nghiệp.' },
        { name: 'Kiểm định chất lượng', desc: 'Quy trình QA/QC nghiêm ngặt từng sản phẩm.' }
      ])
    },
    {
      id: 'publishing',
      name: 'Xuất Bản & Sách',
      category: 'portfolio',
      desc: 'Nhà xuất bản sách, phát hành ấn phẩm văn hóa và tác giả độc lập.',
      title: 'Vertex Publishing House & Bookstore',
      subtitle: 'Đánh thức tri thức, lan tỏa văn hóa đọc sách',
      about: 'Chuyên xuất bản và phát hành các đầu sách hay về kinh doanh, văn học và kỹ năng.',
      contact_email: 'book@vertexpub.vn',
      theme_color: '#b91c1c',
      services_json: JSON.stringify([
        { name: 'Xuất bản sách', desc: 'Hỗ trợ bản quyền, biên tập và ấn hành.' },
        { name: 'Phát hành toàn quốc', desc: 'Phân phối sách đến hệ thống nhà sách.' },
        { name: 'Tác giả độc lập', desc: 'Giải pháp xuất bản cá nhân dễ dàng.' }
      ])
    },
    {
      id: 'biotech',
      name: 'Công Nghệ Sinh Học',
      category: 'saas',
      desc: 'Nghiên cứu sinh học, ứng dụng y dược và nông nghiệp công nghệ cao.',
      title: 'BioGen Innovations & Life Sciences',
      subtitle: 'Ứng dụng công nghệ sinh học vì sức khỏe con người',
      about: 'Nghiên cứu và phát triển các giải pháp sinh học tiên tiến trong y tế và nông nghiệp.',
      contact_email: 'bio@biogen.vn',
      theme_color: '#047857',
      services_json: JSON.stringify([
        { name: 'Nghiên cứu sinh học', desc: 'Phòng lab hiện đại đạt chuẩn quốc tế.' },
        { name: 'Ứng dụng y dược', desc: 'Phát triển hợp chất và dược liệu mới.' },
        { name: 'Công nghệ sinh học nông nghiệp', desc: 'Giống cây trồng chất lượng cao kháng sâu bệnh.' }
      ])
    },
    {
      id: 'automotive',
      name: 'Công Nghệ Ô Tô',
      category: 'corporate',
      desc: 'Dịch vụ nâng cấp xe, phụ kiện ô tô cao cấp và bảo dưỡng chuyên nghiệp.',
      title: 'AutoTech Performance & Care',
      subtitle: 'Nâng tầm trải nghiệm lái xe an toàn và đẳng cấp',
      about: 'Chuyên độ xe, chăm sóc xe detailing và cung cấp phụ kiện ô tô chính hãng.',
      contact_email: 'auto@autotech.vn',
      theme_color: '#2563eb',
      services_json: JSON.stringify([
        { name: 'Chăm sóc xe Detailing', desc: 'Vệ sinh phủ ceramic bảo vệ sơn xe bóng loáng.' },
        { name: 'Nâng cấp đồ chơi xe', desc: 'Lắp đặt màn hình, camera 360 và âm thanh.' },
        { name: 'Bảo dưỡng định kỳ', desc: 'Kiểm tra động cơ và hệ thống điện an toàn.' }
      ])
    },
    {
      id: 'crypto',
      name: 'Blockchain & Web3',
      category: 'saas',
      desc: 'Giải pháp chuỗi khối, ví tiền điện tử và ứng dụng phi tập trung.',
      title: 'ChainSphere Web3 Technologies',
      subtitle: 'Xây dựng hạ tầng tương lai cho internet phi tập trung',
      about: 'Cung cấp giải pháp phát triển smart contract, dApp và tư vấn công nghệ blockchain.',
      contact_email: 'chain@chainsphere.io',
      theme_color: '#7c3aed',
      services_json: JSON.stringify([
        { name: 'Phát triển dApp', desc: 'Ứng dụng phi tập trung tốc độ cao.' },
        { name: 'Kiểm toán bảo mật smart contract', desc: 'Đảm bảo an toàn tài sản số.' },
        { name: 'Tư vấn giải pháp blockchain', desc: 'Ứng dụng chuỗi khối vào doanh nghiệp.' }
      ])
    },
    {
      id: 'metaverse',
      name: 'Thực Tế Ảo & Metaverse',
      category: 'saas',
      desc: 'Phát triển thế giới ảo AR/VR, không gian 3D và trải nghiệm tương tác.',
      title: 'MetaWorld VR & 3D Interactive',
      subtitle: 'Khám phá thế giới thực tế ảo sống động chân thực',
      about: 'Chuyên thiết kế không gian ảo 3D, ứng dụng AR/VR cho giáo dục, bất động sản và giải trí.',
      contact_email: 'meta@metaworld.vn',
      theme_color: '#ec4899',
      services_json: JSON.stringify([
        { name: 'Phát triển không gian 3D', desc: 'Mô phỏng showroom và sự kiện ảo.' },
        { name: 'Ứng dụng AR/VR', desc: 'Trải nghiệm tương tác thực tế tăng cường.' },
        { name: 'Thiết kế nội dung số', desc: 'Tài nguyên 3D chất lượng cao.' }
      ])
    }
  ];
  res.json({ ok: true, templates: fullTemplates });
});

// Offline smart fallback generator
function generateOfflineSite(prompt) {
  const lower = (prompt || '').toLowerCase();
  
  // Danh sách 50 template website hiện đại phong phú
  const modernTemplates = [
    { id: 'saas', name: 'Modern SaaS & Tech', color: '#2563eb' },
    { id: 'portfolio', name: 'Minimal Portfolio', color: '#7c3aed' },
    { id: 'corporate', name: 'Doanh Nghiệp Uy Tín', color: '#0f766e' },
    { id: 'restaurant', name: 'Nhà Hàng & Ẩm Thực', color: '#d97706' },
    { id: 'ecommerce', name: 'Thương Mại Điện Tử', color: '#ec4899' },
    { id: 'agency', name: 'Digital Agency', color: '#4f46e5' },
    { id: 'education', name: 'Giáo Dục & Đào Tạo', color: '#0284c7' },
    { id: 'healthcare', name: 'Y Tế & Sức Khỏe', color: '#059669' },
    { id: 'realestate', name: 'Bất Động Sản', color: '#b45309' },
    { id: 'travel', name: 'Du Lịch & Khám Phá', color: '#0d9488' },
    { id: 'fitness', name: 'Gym & Thể Hình', color: '#dc2626' },
    { id: 'blog', name: 'Blog & Tin Tức', color: '#475569' },
    { id: 'crypto', name: 'Web3 & Crypto', color: '#8b5cf6' },
    { id: 'event', name: 'Sự Kiện & Hội Thảo', color: '#c026d3' },
    { id: 'podcast', name: 'Podcast & Audio', color: '#ea580c' },
    { id: 'photography', name: 'Nhiếp Ảnh Gia', color: '#334155' },
    { id: 'legal', name: 'Luật Sư & Tư Vấn', color: '#1e3a8a' },
    { id: 'nonprofit', name: 'Tổ Chức Từ Thiện', color: '#16a34a' },
    { id: 'bakery', name: 'Tiệm Bánh & Đồ Ngọt', color: '#db2777' },
    { id: 'mechanic', name: 'Dịch Vụ Sửa Chữa', color: '#65a30d' },
    { id: 'cleaning', name: 'Dịch Vụ Vệ Sinh', color: '#0284c7' },
    { id: 'petshop', name: 'Thú Cưng & Pet Shop', color: '#f59e0b' },
    { id: 'wedding', name: 'Đám Cưới & Hỷ Sự', color: '#f43f5e' },
    { id: 'gardening', name: 'Cây Xanh & Cảnh Quan', color: '#15803d' },
    { id: 'logistics', name: 'Vận Tải & Logistics', color: '#1d4ed8' },
    { id: 'gaming', name: 'Gaming & Esports', color: '#9333ea' },
    { id: 'architecture', name: 'Kiến Trúc & Xây Dựng', color: '#78716c' },
    { id: 'accounting', name: 'Kế Toán & Kiểm Toán', color: '#0f766e' },
    { id: 'spa', name: 'Spa & Làm Đẹp', color: '#f472b6' },
    { id: 'security', name: 'Bảo Mật & An Ninh', color: '#0f172a' },
    { id: 'consulting', name: 'Tư Vấn Doanh Nghiệp', color: '#2563eb' },
    { id: 'iot', name: 'IoT & Phần Hứng', color: '#0284c7' },
    { id: 'solar', name: 'Năng Lượng Sạch', color: '#ca8a04' },
    { id: 'fashion', name: 'Thời Trang Cao Cấp', color: '#e11d48' },
    { id: 'music', name: 'Âm Nhạc & Biểu Diễn', color: '#7c3aed' },
    { id: 'art', name: 'Nghệ Thuật Đương Đại', color: '#9333ea' },
    { id: 'caterer', name: 'Dịch Vụ Tiệc Cưới', color: '#d97706' },
    { id: 'coaching', name: 'Life Coach & Đào Tạo', color: '#0d9488' },
    { id: 'interior', name: 'Thiết Kế Nội Thất', color: '#854d0e' },
    { id: 'hr', name: 'Tuyển Dụng & Nhân Sự', color: '#4338ca' },
    { id: 'insurance', name: 'Bảo Hiểm Tài Chính', color: '#1e40af' },
    { id: 'startup', name: 'Startup Công Nghệ', color: '#3b82f6' },
    { id: 'freelance', name: 'Freelancer Hub', color: '#6366f1' },
    { id: 'community', name: 'Cộng Đồng Sáng Tạo', color: '#10b981' },
    { id: 'manufacturing', name: 'Sản Xuất Công Nghiệp', color: '#374151' },
    { id: 'publishing', name: 'Xuất Bản & Sách', color: '#b91c1c' },
    { id: 'biotech', name: 'Công Nghệ Sinh Học', color: '#047857' },
    { id: 'automotive', name: 'Công Nghệ Ô Tô', color: '#2563eb' },
    { id: 'crypto', name: 'Blockchain & Web3', color: '#7c3aed' },
    { id: 'metaverse', name: 'Thực Tế Ảo & Metaverse', color: '#ec4899' }
  ];

  let title = "Doanh Nghiệp Số";
  let subtitle = "Giải pháp hiện đại cho doanh nghiệp của bạn";
  let about = "Chúng tôi cung cấp các giải pháp tối ưu hóa quy trình, nâng cao hiệu suất và phát triển thương hiệu bền vững trên nền tảng số.";
  let theme_color = "#2563eb";
  let contact_email = "contact@doanhnghiep.vn";
  let template_id = "saas";
  let services = [
    { name: "Tư vấn chiến lược", desc: "Định hướng phát triển và tối ưu chi phí hiệu quả." },
    { name: "Giải pháp công nghệ", desc: "Ứng dụng công nghệ tiên tiến vào hoạt động kinh doanh." },
    { name: "Hỗ trợ khách hàng", desc: "Đồng hành cùng bạn 24/7 mọi lúc mọi nơi." }
  ];

  if (lower.includes('nhà hàng') || lower.includes('quan an') || lower.includes('ẩm thực') || lower.includes('food') || lower.includes('cafe') || lower.includes('cà phê') || lower.includes('bánh')) {
    title = "Ẩm Thực & Cà Phê Việt";
    subtitle = "Hương vị truyền thống, không gian ấm cúng trọn vẹn";
    about = "Nơi hội tụ những món ăn ngon miệng, thức uống tươi mới cùng không gian thư giãn tuyệt vời cho bạn và gia đình.";
    theme_color = "#d97706";
    template_id = "restaurant";
    contact_email = "booking@amthucviet.vn";
    services = [
      { name: "Thực đơn đặc sản", desc: "Chế biến từ nguyên liệu tươi ngon chọn lọc mỗi ngày." },
      { name: "Đặt bàn trực tuyến", desc: "Giữ chỗ nhanh chóng, phục vụ chu đáo tận tình." },
      { name: "Tiệc & Sự kiện", desc: "Không gian sang trọng cho sinh nhật, liên hoan và hội họp." }
    ];
  } else if (lower.includes('portfolio') || lower.includes('cá nhân') || lower.includes('cv') || lower.includes('thiết kế') || lower.includes('design') || lower.includes('nhiếp ảnh')) {
    title = "Creative Portfolio Studio";
    subtitle = "Không gian trưng bày các dự án nghệ thuật & thiết kế ấn tượng";
    about = "Chuyên sáng tạo các giải pháp thiết kế nhận diện thương hiệu, giao diện người dùng và tác phẩm nghệ thuật truyền cảm hứng.";
    theme_color = "#7c3aed";
    template_id = "portfolio";
    contact_email = "designer@creativestudio.vn";
    services = [
      { name: "Thiết kế UI/UX", desc: "Giao diện hiện đại, trực quan và tối ưu trải nghiệm khách hàng." },
      { name: "Bộ nhận diện thương hiệu", desc: "Logo, màu sắc và ấn phẩm quảng bá độc đáo mang phong cách riêng." },
      { name: "Nhiếp ảnh & Truyền thông", desc: "Ghi lại những khoảnh khắc chân thực và hình ảnh sản phẩm nổi bật." }
    ];
  } else if (lower.includes('tập đoàn') || lower.includes('corporate') || lower.includes('tài chính') || lower.includes('luật') || lower.includes('xây dựng') || lower.includes('bất động sản')) {
    title = "Tập Đoàn Đầu Tư & Phát Triển Toàn Cầu";
    subtitle = "Uy tín hàng đầu - Giá trị bền vững - Đối tác tin cậy";
    about = "Cam kết mang đến chuẩn mực quản trị quốc tế, dịch vụ chuyên nghiệp và hiệu quả vượt trội cho các đối tác chiến lược.";
    theme_color = "#0f766e";
    template_id = "corporate";
    contact_email = "info@corporategroup.vn";
    services = [
      { name: "Tư vấn doanh nghiệp", desc: "Định hướng chiến lược quản trị và phát triển thị trường sâu rộng." },
      { name: "Quản lý dự án", desc: "Thực thi chuyên nghiệp, đảm bảo tiến độ và chất lượng chuẩn mực." },
      { name: "Hợp tác đầu tư", desc: "Mở rộng cơ hội kinh doanh đa ngành với lợi nhuận bền vững." }
    ];
  } else if (lower.includes('thời trang') || lower.includes('shop') || lower.includes('quan ao') || lower.includes('store')) {
    title = "Thời Trang & Phong Cách";
    subtitle = "Xu hướng thời trang mới nhất mỗi ngày";
    about = "Cung cấp các sản phẩm thời trang chất lượng cao, mẫu mã trẻ trung, thanh lịch phù hợp với mọi phong cách.";
    theme_color = "#ec4899";
    template_id = "saas";
    contact_email = "support@thoitrang.vn";
    services = [
      { name: "Bộ sưu tập mới", desc: "Cập nhật các xu hướng thời trang thịnh hành nhất." },
      { name: "Giao hàng tận nơi", desc: "Vận chuyển nhanh chóng, kiểm tra hàng trước khi thanh toán." },
      { name: "Đổi trả dễ dàng", desc: "Chính sách hỗ trợ khách hàng linh hoạt trong 7 ngày." }
    ];
  }

  return {
    title,
    subtitle,
    about,
    theme_color,
    template_id,
    contact_email,
    services_json: JSON.stringify(services)
  };
}

// Helper for remote AI calls
async function callRemoteAi({ provider, apiKey, model, baseUrl, prompt }) {
  const systemInstruction = "Bạn là chuyên gia kiến trúc website. Hãy tạo dữ liệu website dạng JSON hợp lệ duy nhất với các trường: title (string), subtitle (string), about (string), theme_color (mã hex như #2563eb, #7c3aed, #0f766e, #d97706), template_id (một trong 4 giá trị: 'saas', 'portfolio', 'corporate', 'restaurant'), contact_email (string), services (mảng gồm các object { name: string, desc: string } từ 2 đến 4 dịch vụ). Chỉ trả về JSON thuần, không kèm markdown backticks hay giải thích.";
  
  if (provider === 'gemini') {
    const effectiveModel = model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(effectiveModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload = JSON.stringify({
      contents: [
        { role: 'user', parts: [{ text: `${systemInstruction}\n\nYêu cầu người dùng: ${prompt}` }] }
      ],
      generationConfig: { temperature: 0.7 }
    });
    
    const responseText = await makeHttpRequest(url, { method: 'POST', headers: { 'Content-Type': 'application/json' } }, payload);
    const parsed = JSON.parse(responseText);
    const rawAiText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return cleanAndParseAiJson(rawAiText);
  } else if (provider === 'anthropic') {
    const effectiveModel = model || 'claude-3-5-haiku-20241022';
    const url = 'https://api.anthropic.com/v1/messages';
    const payload = JSON.stringify({
      model: effectiveModel,
      max_tokens: 1500,
      system: systemInstruction,
      messages: [{ role: 'user', content: prompt }]
    });
    const responseText = await makeHttpRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      }
    }, payload);
    const parsed = JSON.parse(responseText);
    const rawAiText = parsed?.content?.[0]?.text || '';
    return cleanAndParseAiJson(rawAiText);
  } else {
    // OpenAI / Groq / DeepSeek / Custom OpenAI-compatible
    let endpoint = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    if (!endpoint.endsWith('/chat/completions')) {
      endpoint += '/chat/completions';
    }
    const effectiveModel = model || (provider === 'groq' ? 'llama-3.3-70b-versatile' : (provider === 'deepseek' ? 'deepseek-chat' : 'gpt-4o-mini'));
    const payload = JSON.stringify({
      model: effectiveModel,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7
    });
    const responseText = await makeHttpRequest(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      }
    }, payload);
    const parsed = JSON.parse(responseText);
    const rawAiText = parsed?.choices?.[0]?.message?.content || '';
    return cleanAndParseAiJson(rawAiText);
  }
}

function makeHttpRequest(targetUrl, options, bodyData) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(targetUrl);
      const client = u.protocol === 'https:' ? https : http;
      const reqOpts = {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || (u.protocol === 'https:' ? 443 : 80),
        path: u.pathname + u.search,
        method: options.method || 'GET',
        headers: options.headers || {},
        timeout: 12000
      };
      
      const req = client.request(reqOpts, (res) => {
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(data);
          } else {
            reject(new Error(`API responded with status ${res.statusCode}: ${data.slice(0, 200)}`));
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Yêu cầu tới dịch vụ AI bị quá thời gian (timeout).'));
      });

      req.on('error', (err) => {
        reject(err);
      });

      if (bodyData) {
        req.write(bodyData);
      }
      req.end();
    } catch (e) {
      reject(e);
    }
  });
}

function cleanAndParseAiJson(text) {
  let clean = (text || '').trim();
  clean = clean.replace(/^(json)?/i, '').replace(/$/g, '').trim();
  const firstOpen = clean.indexOf('{');
  const lastClose = clean.lastIndexOf('}');
  if (firstOpen !== -1 && lastClose > firstOpen) {
    clean = clean.slice(firstOpen, lastClose + 1);
  }
  const parsed = JSON.parse(clean);
  return {
    title: parsed.title || 'Website Doanh Nghiệp',
    subtitle: parsed.subtitle || 'Giải pháp toàn diện',
    about: parsed.about || 'Chúng tôi cung cấp các sản phẩm và dịch vụ chuyên nghiệp.',
    theme_color: parsed.theme_color || '#2563eb',
    template_id: ['saas', 'portfolio', 'corporate', 'restaurant'].includes(parsed.template_id) ? parsed.template_id : 'saas',
    contact_email: parsed.contact_email || 'lienhe@domain.vn',
    services_json: JSON.stringify(Array.isArray(parsed.services) ? parsed.services : [
      { name: 'Dịch vụ chủ lực', desc: 'Mô tả dịch vụ chất lượng cao.' }
    ])
  };
}

// AI Models Endpoint (Dynamic fetch for Gemini and Anthropic with fallback)
app.post('/api/ai/models', async (req, res) => {
  const { provider, apiKey, baseUrl } = req.body;
  
  const standardModels = {
    gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'],
    anthropic: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
    custom: ['deepseek-chat', 'deepseek-reasoner', 'llama3-70b-8192', 'mixtral-8x7b-32768']
  };

  const prov = provider || 'openai';
  if (standardModels[prov] && !apiKey) {
    return res.json({ ok: true, models: standardModels[prov] });
  }

  try {
    if (prov === 'gemini' && apiKey) {
      const resp = await makeHttpRequest(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, {
        method: 'GET'
      });
      if (resp && resp.models && Array.isArray(resp.models)) {
        const list = resp.models
          .map(m => m.name ? m.name.replace(/^models\//, '') : '')
          .filter(name => name && (name.includes('gemini')));
        if (list.length > 0) {
          return res.json({ ok: true, models: list });
        }
      }
    } else if (prov === 'anthropic' && apiKey) {
      const host = (baseUrl || 'https://api.anthropic.com').replace(/\/+$/, '');
      const resp = await makeHttpRequest(`${host}/v1/models`, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        }
      });
      if (resp && resp.data && Array.isArray(resp.data)) {
        const list = resp.data.map(m => m.id || m.name).filter(Boolean);
        if (list.length > 0) {
          return res.json({ ok: true, models: list });
        }
      }
    } else if (prov === 'openai' || prov === 'custom') {
      const host = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const resp = await makeHttpRequest(`${host}/models`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      if (resp && resp.data && Array.isArray(resp.data)) {
        const list = resp.data.map(m => m.id).filter(id => id.includes('gpt') || id.includes('deepseek') || id.includes('chat') || id.includes('instruct'));
        if (list.length > 0) return res.json({ ok: true, models: list });
      }
    }
    return res.json({ ok: true, models: standardModels[prov] || ['default-model'] });
  } catch (err) {
    return res.json({ ok: true, models: standardModels[prov] || ['default-model'], note: 'Using standard fallback model list because live fetching failed: ' + err.message });
  }
});

// AI Test Provider Endpoint
app.post('/api/ai/test-provider', async (req, res) => {
  const { provider, apiKey, model, baseUrl } = req.body;
  if (!apiKey) {
    return res.status(400).json({ ok: false, error: 'Thiếu API Key để kiểm tra kết nối.' });
  }
  try {
    await callRemoteAi({
      provider: provider || 'openai',
      apiKey,
      model,
      baseUrl,
      prompt: 'Kiểm tra kết nối và tạo 1 tiêu đề ngắn gọn.'
    });
    res.json({ ok: true, message: `Kết nối thành công tới nhà cung cấp ${provider || 'AI'}!` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message || 'Không thể kết nối tới nhà cung cấp AI.' });
  }
});

// AI Generate Endpoint
app.post('/api/ai/generate', async (req, res) => {
  const { prompt, provider, apiKey, model, baseUrl } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  if (apiKey) {
    try {
      const result = await callRemoteAi({ provider, apiKey, model, baseUrl, prompt });
      return res.json(result);
    } catch (err) {
      console.warn('Remote AI failed, falling back to smart offline generator:', err.message);
      const fallback = generateOfflineSite(prompt);
      return res.json({
        ...fallback,
        _notice: `Đã tự động chuyển sang bộ tạo thông minh cục bộ do kết nối nhà cung cấp AI không thành công: ${err.message}`
      });
    }
  }

  // Offline fallback
  const offlineResult = generateOfflineSite(prompt);
  res.json(offlineResult);
});

// CRUD Sites
app.get('/api/sites', (req, res) => {
  const sites = readData();
  sites.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  res.json(sites);
});

app.get('/api/sites/:id', (req, res) => {
  const sites = readData();
  const site = sites.find(s => s.id == req.params.id);
  if (!site) {
    return res.status(404).json({ error: 'Site not found' });
  }
  res.json(site);
});

app.post('/api/sites', (req, res) => {
  const { title, subtitle, about, services_json, contact_email, theme_color, template_id } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const validTemplates = ['saas', 'portfolio', 'corporate', 'restaurant'];
  const assignedTemplate = validTemplates.includes(template_id) ? template_id : 'saas';

  const sites = readData();
  const newId = sites.length > 0 ? Math.max(...sites.map(s => s.id)) + 1 : 1;
  const newSite = {
    id: newId,
    title,
    subtitle: subtitle || '',
    about: about || '',
    services_json: services_json || '[]',
    contact_email: contact_email || '',
    theme_color: theme_color || '#2563eb',
    template_id: assignedTemplate,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  sites.push(newSite);
  writeData(sites);
  res.json({ id: newId, message: 'Site created successfully', site: newSite });
});

app.put('/api/sites/:id', (req, res) => {
  const { title, subtitle, about, services_json, contact_email, theme_color, template_id } = req.body;
  const validTemplates = ['saas', 'portfolio', 'corporate', 'restaurant'];
  const sites = readData();
  const index = sites.findIndex(s => s.id == req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Site not found' });
  }
  
  const updatedTemplate = template_id !== undefined 
    ? (validTemplates.includes(template_id) ? template_id : sites[index].template_id || 'saas')
    : (sites[index].template_id || 'saas');

  sites[index] = {
    ...sites[index],
    title: title !== undefined ? title : sites[index].title,
    subtitle: subtitle !== undefined ? subtitle : sites[index].subtitle,
    about: about !== undefined ? about : sites[index].about,
    services_json: services_json !== undefined ? services_json : sites[index].services_json,
    contact_email: contact_email !== undefined ? contact_email : sites[index].contact_email,
    theme_color: theme_color !== undefined ? theme_color : sites[index].theme_color,
    template_id: updatedTemplate,
    updated_at: new Date().toISOString()
  };
  writeData(sites);
  res.json({ message: 'Site updated successfully', site: sites[index] });
});

app.delete('/api/sites/:id', (req, res) => {
  let sites = readData();
  const initialLength = sites.length;
  sites = sites.filter(s => s.id != req.params.id);
  if (sites.length === initialLength) {
    return res.status(404).json({ error: 'Site not found' });
  }
  writeData(sites);
  res.json({ message: 'Site deleted successfully' });
});

// Helper to render HTML layouts based on template_id
function renderSiteHtml(site) {
  let services = [];
  // Hỗ trợ chuyển đổi chế độ giao diện sáng/tối đồng bộ với CSS variables và render 50 template

  try {
    services = JSON.parse(site.services_json || '[]');
  } catch (e) {}

  const escapeHtml = (str) => {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, s => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[s]));
  };

  const title = escapeHtml(site.title);
  const subtitle = escapeHtml(site.subtitle);
  const about = escapeHtml(site.about);
  const email = escapeHtml(site.contact_email);
  const color = site.theme_color || '#2563eb';
  const templateId = site.template_id || 'saas';
  const year = new Date().getFullYear();

  if (templateId === 'portfolio') {
    const itemsHtml = services.map((s, i) => `
      <article class="work-card">
        <div class="work-number">0${i + 1}</div>
        <div class="work-content">
          <h3>${escapeHtml(s.name)}</h3>
          <p>${escapeHtml(s.desc)}</p>
        </div>
      </article>
    `).join('');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Portfolio</title>
  <style>
    :root { --accent: ${color}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0b0f19; color: #f3f4f6; line-height: 1.7; }
    .container { max-width: 1040px; margin: 0 auto; padding: 0 1.5rem; }
    header { padding: 6rem 0 4rem; border-bottom: 1px solid #1f2937; }
    .badge { display: inline-block; padding: 0.35rem 0.9rem; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 999px; font-size: 0.85rem; color: var(--accent); margin-bottom: 1.5rem; text-transform: uppercase; letter-spacing: 0.05em; }
    h1 { font-size: clamp(2.4rem, 5vw, 4rem); font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 1.25rem; color: #ffffff; }
    .subtitle { font-size: 1.25rem; color: #9ca3af; max-width: 680px; }
    section { padding: 5rem 0; }
    .section-title { font-size: 1rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); margin-bottom: 2rem; }
    .about-box { background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 2.5rem; font-size: 1.15rem; color: #d1d5db; }
    .works-list { display: grid; gap: 1.5rem; }
    .work-card { display: flex; gap: 2rem; align-items: flex-start; background: #111827; border: 1px solid #1f2937; border-radius: 16px; padding: 2rem; transition: transform 0.2s, border-color 0.2s; }
    .work-card:hover { transform: translateY(-3px); border-color: var(--accent); }
    .work-number { font-size: 2rem; font-weight: 800; color: var(--accent); opacity: 0.8; font-variant-numeric: tabular-nums; }
    .work-content h3 { font-size: 1.35rem; color: #ffffff; margin-bottom: 0.5rem; }
    .work-content p { color: #9ca3af; }
    footer { padding: 4rem 0; border-top: 1px solid #1f2937; text-align: center; color: #6b7280; }
    .btn-contact { display: inline-block; margin-top: 1.5rem; background: var(--accent); color: white; padding: 0.85rem 2rem; border-radius: 999px; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="badge">Creative Portfolio</div>
      <h1>${title}</h1>
      <p class="subtitle">${subtitle}</p>
    </header>
    <main>
      <section>
        <div class="section-title">Giới thiệu</div>
        <div class="about-box">${about}</div>
      </section>
      <section>
        <div class="section-title">Dự án & Năng lực</div>
        <div class="works-list">${itemsHtml}</div>
      </section>
    </main>
    <footer>
      <p>Sẵn sàng hợp tác cho các dự án mới</p>
      <a href="mailto:${email}" class="btn-contact">Liên hệ: ${email}</a>
      <p style="margin-top: 2rem; font-size: 0.85rem;">&copy; ${year} ${title}. Đã đăng ký bản quyền.</p>
    </footer>
  </div>
</body>
</html>`;
  }

  if (templateId === 'corporate') {
    const cardsHtml = services.map(s => `
      <div class="corp-card">
        <div class="corp-icon-box">✓</div>
        <h3>${escapeHtml(s.name)}</h3>
        <p>${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Doanh Nghiệp</title>
  <style>
    :root { --primary: ${color}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f4f6f9; color: #1e293b; line-height: 1.6; }
    .top-nav { background: #ffffff; border-bottom: 2px solid #e2e8f0; padding: 1.25rem 2rem; display: flex; justify-content: space-between; align-items: center; }
    .brand-name { font-size: 1.35rem; font-weight: 700; color: var(--primary); }
    .hero { background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color: white; padding: 5rem 2rem; text-align: center; border-bottom: 4px solid var(--primary); }
    .hero h1 { font-size: 2.75rem; margin-bottom: 1rem; }
    .hero p { font-size: 1.25rem; opacity: 0.9; max-width: 760px; margin: 0 auto; }
    .container { max-width: 1100px; margin: -2.5rem auto 4rem; padding: 0 1.5rem; }
    .corp-overview { background: white; border-radius: 8px; padding: 3rem; box-shadow: 0 10px 25px rgba(0,0,0,0.06); margin-bottom: 3.5rem; }
    .corp-overview h2 { color: var(--primary); margin-bottom: 1rem; font-size: 1.75rem; }
    .section-heading { text-align: center; margin-bottom: 2.5rem; }
    .section-heading h2 { font-size: 2rem; color: #0f172a; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; }
    .corp-card { background: white; border-radius: 8px; padding: 2.25rem; border-top: 4px solid var(--primary); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .corp-icon-box { display: inline-flex; width: 36px; height: 36px; border-radius: 50%; background: #e0f2fe; color: var(--primary); align-items: center; justify-content: center; font-weight: bold; margin-bottom: 1rem; }
    .corp-card h3 { font-size: 1.3rem; margin-bottom: 0.75rem; color: #0f172a; }
    .corp-card p { color: #64748b; font-size: 0.95rem; }
    footer { background: #0f172a; color: #94a3b8; padding: 3.5rem 2rem; text-align: center; }
    footer h3 { color: white; margin-bottom: 0.75rem; }
    footer a { color: #38bdf8; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <nav class="top-nav">
    <div class="brand-name">${title}</div>
    <a href="mailto:${email}" style="color:var(--primary); font-weight:600; text-decoration:none;">Liên hệ: ${email}</a>
  </nav>
  <header class="hero">
    <h1>${title}</h1>
    <p>${subtitle}</p>
  </header>
  <div class="container">
    <div class="corp-overview">
      <h2>Tầm Nhìn & Sứ Mệnh</h2>
      <p style="font-size: 1.1rem; color: #475569;">${about}</p>
    </div>
    <div class="section-heading">
      <h2>Dịch Vụ Chiến Lược</h2>
      <p style="color: #64748b;">Giải pháp toàn diện được chuẩn hóa theo chất lượng quốc tế</p>
    </div>
    <div class="grid">${cardsHtml}</div>
  </div>
  <footer>
    <h3>${title}</h3>
    <p>Đối tác phát triển bền vững của doanh nghiệp</p>
    <p style="margin-top: 1rem;">Email tiếp nhận thông tin: <a href="mailto:${email}">${email}</a></p>
    <p style="margin-top: 2rem; font-size: 0.85rem;">&copy; ${year} ${title}. Bản quyền thuộc về công ty.</p>
  </footer>
</body>
</html>`;
  }

  if (templateId === 'restaurant') {
    const menuCards = services.map(s => `
      <div class="menu-card">
        <div class="menu-head">
          <h3>${escapeHtml(s.name)}</h3>
          <span class="menu-badge">Đặc sản</span>
        </div>
        <p class="menu-desc">${escapeHtml(s.desc)}</p>
      </div>
    `).join('');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Ẩm Thực & Nhà Hàng</title>
  <style>
    :root { --accent: ${color}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Georgia, serif, system-ui; background: #fffbf5; color: #292524; line-height: 1.7; }
    .hero { background: radial-gradient(circle, #3d1c02 0%, #1c0d02 100%); color: #fef3c7; text-align: center; padding: 6rem 1.5rem; border-bottom: 5px solid var(--accent); }
    .hero-tag { font-family: system-ui; text-transform: uppercase; letter-spacing: 0.2em; font-size: 0.85rem; color: var(--accent); margin-bottom: 1rem; }
    .hero h1 { font-size: clamp(2.5rem, 5vw, 3.8rem); font-weight: normal; margin-bottom: 1rem; color: #fff; }
    .hero p { font-size: 1.25rem; font-style: italic; opacity: 0.9; max-width: 650px; margin: 0 auto; }
    .container { max-width: 980px; margin: 0 auto; padding: 4.5rem 1.5rem; }
    .story { text-align: center; max-width: 720px; margin: 0 auto 4.5rem; }
    .story h2 { font-size: 2.2rem; color: #78350f; margin-bottom: 1.25rem; }
    .story p { font-size: 1.15rem; color: #57534e; }
    .menu-section h2 { text-align: center; font-size: 2.2rem; color: #78350f; margin-bottom: 2.5rem; }
    .menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; }
    .menu-card { background: #ffffff; border: 1px solid #fde68a; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 15px rgba(217,119,6,0.06); transition: transform 0.2s; }
    .menu-card:hover { transform: translateY(-4px); }
    .menu-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.75rem; }
    .menu-head h3 { font-size: 1.35rem; color: #451a03; }
    .menu-badge { font-family: system-ui; font-size: 0.75rem; background: #fef3c7; color: #b45309; padding: 0.2rem 0.6rem; border-radius: 4px; font-weight: 600; }
    .menu-desc { font-family: system-ui; color: #78716c; font-size: 0.95rem; }
    .booking-banner { margin-top: 4.5rem; background: #78350f; color: #fef3c7; border-radius: 16px; padding: 3rem 2rem; text-align: center; }
    .booking-banner h3 { font-size: 1.8rem; margin-bottom: 1rem; color: white; }
    .btn-book { display: inline-block; background: var(--accent); color: white; padding: 0.85rem 2rem; border-radius: 999px; text-decoration: none; font-family: system-ui; font-weight: bold; margin-top: 1rem; }
    footer { text-align: center; padding: 3rem 1.5rem; color: #a8a29e; font-family: system-ui; font-size: 0.9rem; }
  </style>
</head>
<body>
  <header class="hero">
    <div class="hero-tag">Hương Vị Trứ Danh</div>
    <h1>${title}</h1>
    <p>${subtitle}</p>
  </header>
  <main class="container">
    <section class="story">
      <h2>Không Gian & Ẩm Thực</h2>
      <p>${about}</p>
    </section>
    <section class="menu-section">
      <h2>Thực Đơn Chọn Lọc</h2>
      <div class="menu-grid">${menuCards}</div>
    </section>
    <div class="booking-banner">
      <h3>Thưởng Thức Hương Vị Đích Thực</h3>
      <p>Đặt bàn trước để có được vị trí đẹp và trải nghiệm phục vụ hoàn hảo nhất</p>
      <a href="mailto:${email}" class="btn-book">Liên Hệ Đặt Chỗ: ${email}</a>
    </div>
  </main>
  <footer>
    <p>&copy; ${year} ${title}. Hân hạnh phục vụ quý khách.</p>
  </footer>
</body>
</html>`;
  }

  // Default: modern SaaS / Tech layout
  const servicesHtml = services.map(s => `
    <div class="saas-card">
      <div class="card-pill">Tính năng</div>
      <h3>${escapeHtml(s.name)}</h3>
      <p>${escapeHtml(s.desc)}</p>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    :root { --primary: ${color}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #1e293b; background: #ffffff; line-height: 1.6; }
    header { background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%); border-bottom: 1px solid #e2e8f0; padding: 5rem 2rem; text-align: center; }
    .badge { display: inline-block; background: #eff6ff; color: var(--primary); padding: 0.35rem 1rem; border-radius: 999px; font-weight: 600; font-size: 0.85rem; margin-bottom: 1.25rem; border: 1px solid #bfdbfe; }
    header h1 { margin: 0 0 1.25rem 0; font-size: clamp(2.2rem, 5vw, 3.5rem); font-weight: 800; color: #0f172a; letter-spacing: -0.02em; }
    header p { margin: 0 auto 2rem; font-size: 1.25rem; color: #64748b; max-width: 700px; }
    .btn-hero { display: inline-block; background: var(--primary); color: white; padding: 0.85rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; box-shadow: 0 4px 14px rgba(37,99,235,0.3); transition: opacity 0.2s; }
    .btn-hero:hover { opacity: 0.9; }
    .container { max-width: 1080px; margin: 0 auto; padding: 4.5rem 2rem; }
    .about { margin-bottom: 4.5rem; text-align: center; max-width: 800px; margin-left: auto; margin-right: auto; }
    .about h2 { color: #0f172a; font-size: 2rem; margin-bottom: 1rem; }
    .about p { font-size: 1.15rem; color: #475569; }
    .services-title { text-align: center; margin-bottom: 3rem; }
    .services-title h2 { font-size: 2rem; color: #0f172a; }
    .services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; }
    .saas-card { background: #f8fafc; padding: 2.25rem; border-radius: 12px; border: 1px solid #e2e8f0; transition: transform 0.2s, box-shadow 0.2s; position: relative; }
    .saas-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px -10px rgba(0,0,0,0.1); border-color: var(--primary); }
    .card-pill { font-size: 0.75rem; color: var(--primary); font-weight: 700; text-transform: uppercase; margin-bottom: 0.75rem; letter-spacing: 0.05em; }
    .saas-card h3 { font-size: 1.3rem; margin-bottom: 0.75rem; color: #0f172a; }
    .saas-card p { color: #64748b; font-size: 0.95rem; }
    footer { background: #0f172a; color: white; text-align: center; padding: 3.5rem 2rem; margin-top: 5rem; }
    footer a { color: #60a5fa; text-decoration: none; }
  </style>
</head>
<body>
  <header>
    <div class="badge">Giải Pháp Số Toàn Diện</div>
    <h1>${title}</h1>
    <p>${subtitle}</p>
    <a href="mailto:${email}" class="btn-hero">Bắt Đầu Ngay</a>
  </header>
  <main class="container">
    <section class="about">
      <h2>Về Chúng Tôi</h2>
      <p>${about}</p>
    </section>
    <section>
      <div class="services-title">
        <h2>Giải Pháp & Dịch Vụ</h2>
        <p style="color: #64748b; margin-top: 0.5rem;">Mọi thứ bạn cần để phát triển vượt trội</p>
      </div>
      <div class="services-grid">
        ${servicesHtml}
      </div>
    </section>
  </main>
  <footer>
    <h2>Liên Hệ Với Chúng Tôi</h2>
    <p style="margin-top: 0.5rem;">Email: <a href="mailto:${email}">${email}</a></p>
    <p style="margin-top: 2rem; font-size: 0.875rem; opacity: 0.7;">&copy; ${year} ${title}. All rights reserved.</p>
  </footer>
</body>
</html>`;
}

app.get('/api/sites/:id/export', (req, res) => {
  const sites = readData();
  const site = sites.find(s => s.id == req.params.id);
  if (!site) {
    return res.status(404).send('Site not found');
  }
  
  const html = renderSiteHtml(site);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="site-${site.id}-${site.template_id || 'saas'}.html"`);
  res.send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PiSite Builder running on port ${PORT}`);
});
