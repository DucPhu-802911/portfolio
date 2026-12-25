import projects from './stories.vi.js';

export default {
  lang: 'vi', other: 'en', otherLabel: 'EN', otherName: 'English version',
  name: 'Nguyễn Hoàng Đức Phú', short: 'Đức Phú',
  title: 'Nguyễn Hoàng Đức Phú, dữ liệu và sản phẩm fintech',
  description: 'Ba sản phẩm fintech đang chạy thật: ngân hàng số NeoViet 360, VN Market Risk cho công ty chứng khoán và RoundTrip AML phát hiện rửa tiền.',
  skip: 'Tới phần dự án', nav: { projects: 'Dự án', about: 'Về tôi', contact: 'Liên hệ', main: 'Chính' },
  hero: {
    line: 'Tôi làm dữ liệu và sản phẩm fintech, từ bản yêu cầu đầu tiên đến lúc chạy thật.', cta: 'Xem ba dự án',
    more: 'Cuộn xuống để bay qua ruộng.', note: (a, b) => `Ruộng bậc thang này là VN\u2011Index từ ${a} đến ${b}.`,
    fieldTitle: 'Bảy năm VN\u2011Index, mỗi luống một năm', fieldHelp: 'Chỗ cao là lúc chỉ số cao. Rê chuột hoặc chạm vào ruộng để xem từng phiên, hoặc tới thẳng một ngày đáng nhớ:',
    marks: { max: 'Cao nhất', min: 'Thấp nhất', fall: 'Phiên giảm mạnh nhất', rise: 'Phiên tăng mạnh nhất' }, points: 'điểm'
  },
  read: 'Đọc câu chuyện dự án', live: 'Mở bản chạy thật', code: 'Xem mã nguồn', back: 'Về trang chính', next: 'Dự án tiếp theo', tabsLabel: 'Các phần của câu chuyện',
  tabs: [['van-de', 'Vấn đề'], ['yeu-cau', 'Yêu cầu'], ['du-lieu', 'Dữ liệu và kỹ thuật'], ['ket-qua', 'Kết quả'], ['gioi-han', 'Giới hạn']],
  words: { onward: 'Đọc tiếp:', before: 'Trước đây', after: 'Với sản phẩm', done: 'Xong khi', why: 'Vì sao', trade: 'Đánh đổi' },
  facts: { role: 'Vai trò', tech: 'Công nghệ', state: 'Trạng thái' },
  about: {
    title: 'Một gốc fintech, bốn rễ dữ liệu',
    text: 'Tôi là sinh viên năm cuối ngành Fintech, Trường Đại học Kinh tế – Luật, ĐHQG-HCM. Tôi thường bắt đầu bằng việc viết ra ai sẽ dùng và họ cần quyết định điều gì, rồi mới chọn dữ liệu và công nghệ.',
    tree: 'Cây đa với bốn rễ lớn, mỗi rễ dẫn xuống một mảng công việc',
    roots: [
      ['Phân tích nghiệp vụ', 'Viết BRD, chân dung người dùng, luồng nghiệp vụ và tiêu chí nghiệm thu.'],
      ['Phân tích dữ liệu', 'SQL, Power BI, Excel. Biến 99.201 giao dịch mẫu thành 6 phát hiện, mỗi phát hiện đi kèm bằng chứng và đề xuất.'],
      ['Kỹ thuật dữ liệu', 'Python, PySpark, Databricks, dbt, PostgreSQL. Dữ liệu 711 cổ phiếu tự cập nhật mỗi ngày giao dịch.'],
      ['Khoa học dữ liệu', 'Chấm điểm rủi ro, phát hiện rửa tiền, dự báo chi tiêu, AI trả lời có trích nguồn.']
    ],
    waysTitle: 'Cách tôi làm việc',
    ways: [
      ['Hỏi người dùng trước', 'Ai dùng sản phẩm này, và họ dùng nó để quyết định việc gì? Tôi trả lời được câu đó rồi mới viết mã.'],
      ['Giữ cả con số không đẹp', 'Chỗ nào là dữ liệu mô phỏng, tôi ghi rõ. Mô hình thua cách đơn giản, tôi cũng ghi.'],
      ['Dùng AI có kiểm soát', 'Một AI viết mã, AI của hãng khác kiểm tra. Cách này từng bắt được lỗi hệ thống đề xuất cho vay nhiều hơn khi thiếu dữ liệu.']
    ],
    hack: { title: 'The Finnovative Hackathon 2025', text: 'Tôi phụ trách dữ liệu và vận hành trong ban tổ chức, đồng thời là Phó ban Nội dung CLB FESE. Tôi soạn đề bài và tài liệu chấm, làm sạch dữ liệu đăng ký cho nhà tài trợ, và dựng dashboard kết quả.', stats: [['Hơn 1.000', 'người tham gia'], ['Hơn 250', 'đội'], ['Hơn 20', 'trường đại học']] }
  },
  flight: {
    title: 'Bay qua bảy năm VN\u2011Index', text: 'Đàn chim lạc bay theo giá đóng cửa của từng phiên. Trời mưa khi chỉ số thấp hơn hai tháng trước, lúa chín khi chỉ số cao hơn. Mỗi tia sét là một phiên mất từ 4,5% trở lên.',
    stops: [
      ['2020-03-24', 'Covid\u201119 kéo xuống đáy', 'Đây là điểm thấp nhất của cả bảy năm, giữa đợt dịch đầu tiên.'],
      ['2021-11-25', 'Lần đầu vượt 1.500 điểm', 'Trong 11 tháng, người trong nước mở hơn 1,3 triệu tài khoản chứng khoán, nhiều hơn cả bốn năm trước cộng lại.'],
      ['2022-11-15', 'Mất 617 điểm từ đỉnh tháng 1', 'Chỉ số giảm 40%. Trái phiếu doanh nghiệp mất niềm tin, cổ phiếu mua bằng tiền vay bị bán giải chấp hàng loạt.'],
      ['2023-09-06', 'Lấy lại 334 điểm từ đáy', 'Mức cao nhất của năm 2023, gần mười tháng sau ngày thấp nhất năm 2022.'],
      ['2024-06-13', 'Chạm 1.300 điểm rồi lùi', 'Cả năm chỉ có 2 phiên đóng cửa trên 1.300 điểm.'],
      ['2025-04-03', 'Phiên giảm mạnh nhất bảy năm', 'Mỹ công bố thuế 46% với hàng Việt Nam. Ngày 9/4 chỉ số còn 1.094 điểm, cuối năm đã lên 1.784 điểm.'],
      ['2026-05-18', 'Đỉnh cao nhất bảy năm', 'Từ đây chỉ số lùi 18,5% cho tới ngày 24/12/2026, rồi đàn chim bay về làng.']
    ]
  },
  end: { title: 'Cùng nói chuyện về dữ liệu và fintech' },
  missing: { title: 'Trang này không có', text: 'Đường dẫn có thể đã đổi.', cta: 'Về trang chính' },
  projects
};
