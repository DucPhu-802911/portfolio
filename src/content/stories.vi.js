// Nội dung ba câu chuyện. Mỗi con số đều lấy từ tài liệu trong kho mã của dự án đó.
export default {
  'neoviet-360': {
    name: 'NeoViet 360', lede: 'Ngân hàng số cho người dùng cá nhân và cửa hàng nhỏ.',
    intro: 'Xem số dư, chuyển khoản và biết tiền đi đâu trong tháng. Số dư là mô phỏng. Tài khoản, sổ cái và cơ sở dữ liệu chạy thật.',
    key: 'Mỗi cây tre là một nhóm chi tiêu trong bộ dữ liệu mẫu, mỗi đốt là một tháng. Đốt càng dài, tháng đó tiêu càng nhiều.',
    alt: 'NeoViet 360 trên laptop và điện thoại',
    beats: [
      ['Biết tiền đi đâu ngay khi mở ứng dụng', 'Trang chủ chỉ giữ số dư, giao dịch gần đây và những việc hay làm nhất. Phần còn lại nằm sau một lần bấm.'],
      ['Cửa hàng nhận tiền bằng mã QR', 'Chủ quán tạo mã, khách quét, hệ thống tự ghép khoản tiền với đúng đơn hàng.'],
      ['Ăn uống là ngân sách dễ vỡ nhất', 'Trong 99.201 giao dịch mẫu, 74% số lượt người dùng theo tháng vượt ngân sách ăn uống. Tôi đề xuất báo sớm khi người dùng tiêu tới 80%.']
    ],
    facts: ['Viết đặc tả, thiết kế và dựng sản phẩm', 'JavaScript, Node.js, PostgreSQL, Go, Python', 'Đang chạy, tiền mô phỏng'],
    panels: [
      [
        { p: 'Khách đưa màn hình "chuyển khoản thành công". Quán đang đông. Chủ quán phải mở ứng dụng ngân hàng, dò xem khoản nào của ai, rồi mới dám giao món. Cuối ngày lại ngồi đối soát bằng tay.' },
        { p: 'Người dùng cá nhân gặp chuyện khác. Tiền nằm ở nhiều tài khoản, nhiều loại tiền, nên một câu đơn giản cũng khó trả lời: tháng này tiền đi đâu?' },
        { cmp: [['Dò từng khoản trong ứng dụng ngân hàng', 'Đơn tự chuyển sang "đã thanh toán" khi tiền về'], ['Đối soát bằng tay cuối ngày', 'Có sẵn bảng tổng kết, khoản lạ nằm riêng một chỗ'], ['Cuối tháng mới biết tiêu quá tay', 'Thấy ngay mình đang tiêu nhanh hay chậm hơn tháng trước']] },
        { fig: 'nvd1', alt: 'Trang chủ NeoViet 360: tổng số dư, giao dịch gần đây, các tài khoản', cap: 'Trang chủ: số dư, giao dịch gần đây và các tài khoản. Số tiền trong ảnh là mô phỏng.' }
      ],
      [
        { p: 'Tôi viết yêu cầu theo từng người dùng, mỗi yêu cầu đi kèm điều kiện để coi là xong.' },
        { stories: [
          ['Là chủ quán, tôi muốn biết khách đã trả đủ chưa, để giao hàng mà không phải mở ứng dụng ngân hàng.', ['Trả thiếu, trả dư và trả sai mã đều có trạng thái riêng', 'Ngân hàng báo trùng một khoản, sổ chỉ ghi một lần']],
          ['Là người dùng, tôi muốn chuyển tiền mà không sợ bị trừ hai lần, kể cả khi mạng chập chờn.', ['Bấm gửi hai lần cùng một lệnh, tiền chỉ đi một lần', 'Tổng bên Nợ và bên Có của mọi bút toán luôn bằng nhau']],
          ['Là chủ thẻ, tôi muốn được cảnh báo khi có chuyện lạ, nhưng tôi mới là người quyết định.', ['AI chỉ được đề xuất khóa thẻ', 'Đề xuất chờ chủ tài khoản xác nhận, không tự chạy']]
        ] },
        { h: 'Cố ý không làm' },
        { p: 'NeoViet không giữ tiền của ai. Tiền đi thẳng từ khách sang tài khoản của cửa hàng, ứng dụng chỉ theo dõi và ghi sổ. Giữ tiền hộ người khác là một ngành khác, cần giấy phép riêng.' },
        { fig: 'nvd4', alt: 'Màn hình thu tiền: tạo mã QR và danh sách yêu cầu gần đây', cap: 'Màn hình thu tiền: tạo mã bên trái, trạng thái từng yêu cầu bên phải.' }
      ],
      [
        { flow: ['Khách quét mã QR', 'Tiền vào tài khoản cửa hàng', 'Hệ thống nhận tin báo', 'Ghép với đơn hàng', 'Ghi sổ cái'] },
        { h: 'Bốn tình huống khi tiền về' },
        { p: 'Đơn 50.000 đồng nhưng khách không phải lúc nào cũng trả đúng 50.000. Sổ cái phải cân trong mọi trường hợp.' },
        { table: { head: ['Khách trả', 'Doanh thu', 'Phần còn lại'], rows: [['Đúng 50.000', '50.000', 'Đơn hoàn tất'], ['Thiếu, chỉ 30.000', '30.000', 'Đơn ở trạng thái trả thiếu'], ['Dư, tới 65.000', '50.000', '15.000 ghi là nợ phải trả lại khách'], ['Mã lạ, 40.000', '0', '40.000 treo lại chờ người xử lý']] } },
        { h: 'Những lựa chọn chính' },
        { why: [
          ['Tách chỗ ghi tiền và chỗ phân tích', 'Hai vùng riêng trong cùng một PostgreSQL. Báo cáo nặng không làm chậm việc chuyển tiền.', 'Dữ liệu phân tích trễ hơn một nhịp so với giao dịch.'],
          ['Ghi sự kiện cùng lúc với tiền', 'Tiền và việc cần báo ra ngoài nằm trong một giao dịch cơ sở dữ liệu. Bên nhận đang nghỉ thì gửi lại sau, không mất tin nào.', 'Bên nhận có thể gặp một tin hai lần, nên phải biết bỏ qua tin trùng.'],
          ['Viết bộ mô phỏng mạng thẻ bằng Go', 'Tôi cần thử cả lúc bị từ chối, hết giờ chờ và hoàn tiền theo chuẩn ISO 8583.', 'Đây không phải mạng thẻ thật, nên chưa nói được gì về tốc độ thực tế.']
        ] }
      ],
      [
        { h: 'Bắt gian lận thẻ' },
        { p: 'Tôi chấm mô hình trên bộ dữ liệu công khai Sparkov, vì đáp án trong đó không do tôi đặt ra. Đội kiểm soát chỉ xem 25 giao dịch mỗi ngày, vậy bắt được bao nhiêu vụ?' },
        { bars: 'Phần gian lận bắt được khi xem 25 giao dịch mỗi ngày', unit: '%', rows: [['Luật theo số tiền', 38.1], ['Tìm điểm bất thường', 52.9], ['Mô hình học từ các vụ cũ', 95, 1]] },
        { h: 'Từ con số đến đề xuất' },
        { table: { head: ['Thấy gì trong dữ liệu mẫu', 'Nên làm gì'], rows: [['74% số lượt người dùng theo tháng vượt ngân sách ăn uống', 'Báo khi tiêu tới 80%, đừng đợi vượt mới báo'], ['Cuối tuần tiêu nhiều hơn ngày thường 24,9%', 'Nhắc hạn mức vào chiều thứ Sáu'], ['Các tháng lễ, Tết tiêu cao hơn 32,2%', 'Túi tiền Tết, tự để dành từ tháng 9']] } },
        { h: 'Trợ lý AI' },
        { p: 'Tôi hỏi thử 24 câu về quy định ngân hàng, 23 câu tìm đúng điều luật ngay ở kết quả đầu tiên. Ba câu cố tình phá dữ liệu hoặc vượt quyền đều bị chặn trước khi tới AI.' },
        { fig: 'nvd2', alt: 'Trang phân tích chi tiêu theo nhóm', cap: 'Trang phân tích: tiền đi đâu và so với tháng trước ra sao.' }
      ],
      [
        { list: ['Số dư và khoản thanh toán trong bản dùng thử là mô phỏng. Chưa có ngân hàng nào đứng sau.', 'Dữ liệu chi tiêu do chương trình sinh ra. Các phát hiện ở trên cho thấy cách tôi phân tích, không phải sự thật về người dùng Việt Nam.', 'Sparkov mô phỏng thẻ ở Mỹ và có quy luật rõ, nên 95% cao hơn mức sẽ gặp ngoài đời.', 'Ứng dụng chạy trên gói miễn phí, lần mở đầu tiên có thể chậm.'] },
        { h: 'Nếu làm lại' },
        { p: 'Tôi sẽ dùng React và TypeScript ngay từ đầu. JavaScript thuần chạy tốt lúc còn vài màn hình, nhưng càng nhiều màn hình thì càng khó giữ mọi thứ nhất quán.' }
      ]
    ]
  },
  'vn-market-risk': {
    name: 'VN Market Risk', lede: 'Sáng nay công ty chứng khoán nên giảm cho vay cổ phiếu nào?',
    intro: 'Mỗi chiều, hệ thống tự cập nhật giá 711 cổ phiếu trên HOSE và HNX, rồi đề xuất mã cần giảm mức cho vay kèm lý do.',
    key: (d, empty) => `Mặt trống là 100 cổ phiếu ngày ${d}, mỗi vạch vàng một mã. Năm vòng đi từ hạng A ở trong ra hạng E ở ngoài.${empty.length ? ` Hôm đó không mã nào hạng ${empty.join(', ')}.` : ''}`,
    alt: 'VN Market Risk trên laptop',
    beats: [
      ['Máy đề xuất, người quyết định', 'Chuyên viên xem lý do của từng đề xuất, trưởng phòng duyệt, và mọi bước đều được lưu lại.'],
      ['Mỗi cổ phiếu một hạng, từ A đến E', '100 cổ phiếu lớn được chấm bằng 6 chỉ số. Điểm của ngày nào chỉ dùng thông tin đã có đúng ngày đó.'],
      ['Nếu thị trường lại rơi như năm 2022', 'Lặp lại đợt giảm 2022–2023 trên 5.000 tài khoản vay mô phỏng: khoảng 2.500 tài khoản sẽ phải nộp thêm tiền.']
    ],
    facts: ['Viết yêu cầu, xử lý dữ liệu, thiết kế và dựng sản phẩm', 'Python, FastAPI, React, Databricks, PostgreSQL, Power BI', 'Đang chạy, tự cập nhật mỗi ngày giao dịch'],
    panels: [
      [
        { p: 'Công ty chứng khoán cho khách vay tiền mua cổ phiếu, rồi giữ chính cổ phiếu đó làm tài sản đảm bảo. Điều đáng sợ nhất là giá chạm sàn mà không ai mua. Lúc đó công ty muốn bán để thu nợ cũng không bán được.' },
        { p: 'Mỗi sáng, phòng rủi ro phải trả lời ba câu hỏi:' },
        { list: ['Mã nào nên giảm hoặc ngừng cho vay?', 'Khách nào sắp phải nộp thêm tiền?', 'Quý tới, sở giao dịch có thể cấm cho vay thêm mã nào?'] },
        { cmp: [['Theo dõi hơn 700 mã trên bảng tính', 'Danh sách ngắn các mã cần xem, kèm lý do'], ['Quyết định theo cảm giác của người trực', 'Hai người: một đề xuất, một duyệt'], ['Khó biết ai đã đổi gì', 'Nhật ký chỉ được ghi thêm, không sửa được']] },
        { fig: 'vn1', alt: "Màn hình Today's Risk với 13 đề xuất giảm cho vay chờ duyệt", cap: 'Màn hình mở đầu ngày 24/12/2026: 13 đề xuất giảm cho vay đang chờ người duyệt.' }
      ],
      [
        { p: 'Tài liệu yêu cầu của tôi bắt đầu từ những người sẽ dùng sản phẩm và quyết định họ phải đưa ra.' },
        { people: [['Hội đồng rủi ro', 'Mã nào rủi ro nhất, nên cho vay bao nhiêu'], ['Vận hành môi giới', 'Thị trường rơi thì bao nhiêu khách phải nộp thêm tiền'], ['Chuyên viên phân tích', 'Bản tin thị trường trước giờ mở cửa'], ['Chuyên viên định lượng', 'Điểm rủi ro có đứng vững trên dữ liệu cũ không'], ['Kỹ sư dữ liệu', 'Hôm nay dữ liệu về đủ chưa']] },
        { stories: [
          ['Là trưởng phòng ký quỹ, tôi muốn duyệt từng đề xuất, để chỉ danh sách đã duyệt mới được đưa ra dùng.', ['Người đề xuất không tự duyệt được đề xuất của mình', 'Mã sở đã cấm luôn có mức cho vay 0%']],
          ['Là người kiểm tra mô hình, tôi muốn chắc rằng hệ thống không nhìn trước tương lai.', ['Kiểm tra tự động cố tình sửa giá của những ngày sau', 'Điểm của hôm nay không được đổi']],
          ['Là người đọc bản tin sáng, tôi muốn tin được mọi con số trong đó.', ['Số nào AI viết mà không có trong dữ liệu thì cả đoạn bị loại', 'Khi đó hệ thống dùng bản viết theo mẫu, không dùng AI']]
        ] },
        { h: 'Một lỗi đáng nhớ' },
        { p: 'Ở một bản đầu, khi thiếu dữ liệu, hệ thống lại đề xuất cho vay nhiều hơn. Lỗi này lộ ra khi tôi cho một AI của hãng khác kiểm tra lại mã. Từ đó có thêm một luật: thiếu bằng chứng thì chặn mọi đề xuất tăng mức cho vay.' }
      ],
      [
        { flow: ['Giá HOSE và HNX', 'Kiểm tra chất lượng', 'Chấm điểm và dự báo', 'Đề xuất kèm lý do', 'Người duyệt'] },
        { h: 'Kiểm tra dữ liệu trước, xây mô hình sau' },
        { p: 'Muốn dự báo mã sắp bị cấm thì phải có danh sách cấm của nhiều quý trước. Tôi dành hẳn một giai đoạn chỉ để xem có lấy được không, và đặt điều kiện: dưới 8 quý thì phải đổi kế hoạch. Kết quả lấy được 34 quý của HNX và 20 quý của HOSE.' },
        { p: 'Danh sách của HOSE là ảnh scan. Tôi dùng nhận dạng chữ để chuyển chúng thành bảng, mỗi dòng giữ đường dẫn về văn bản gốc.' },
        { h: 'Dữ liệu sai thì để riêng' },
        { p: 'Kho giá có hơn 1,1 triệu dòng của 711 cổ phiếu từ năm 2020. Dòng nào vô lý được chuyển sang bảng cách ly kèm lý do. Giá trống không bao giờ được lấp bằng giá của ngày hôm sau.' },
        { h: 'Những lựa chọn chính' },
        { why: [
          ['Trang web đọc file tính sẵn', 'Dữ liệu chỉ đổi mỗi ngày một lần, nên trang mở ngay mà không phải hỏi cơ sở dữ liệu.', 'Không xem được giá trong phiên.'],
          ['GitHub Actions chạy mọi việc mỗi chiều', 'Miễn phí và nằm cạnh mã nguồn, không phải nuôi máy chủ riêng.', 'Khi có hàng chục bước phụ thuộc nhau thì nên chuyển sang Airflow.'],
          ['Databricks xử lý theo ba lớp: thô, sạch, dùng được', 'Tìm ra lỗi thì tính lại được từ bản thô.', 'Bản miễn phí có thể dừng bất cứ lúc nào, nên web phải chạy được cả khi không có nó.']
        ] },
        { fig: 'vn2', alt: 'Bảng xếp hạng rủi ro của 100 cổ phiếu', cap: 'Bảng xếp hạng: điểm, hạng, mức cho vay gợi ý và lý do chính của từng mã.' }
      ],
      [
        { h: 'Dự báo mã sắp bị cấm cho vay' },
        { p: 'Mỗi quý, mô hình chọn 20 mã đáng lo nhất trên mỗi sàn. Trung bình khoảng 4 mã sau đó bị cấm thật, gấp 6 lần chọn bừa. Danh sách này bắt được 42,5% số mã bị cấm mới.' },
        { h: 'Điểm rủi ro: hơn chọn bừa, thua cách đơn giản' },
        { bars: 'Khả năng bắt trúng mã giảm sốc so với chọn ngẫu nhiên', unit: ' lần', rows: [['Chỉ dùng độ biến động', 2.35], ['Điểm 6 chỉ số của tôi', 2.12, 1], ['Chọn ngẫu nhiên', 1]] },
        { p: 'Tôi giữ kết quả này ngay trên màn hình sản phẩm. Lý do điểm của tôi thua: 40% trọng số dành cho thanh khoản, còn bài kiểm tra chỉ đo giá có rơi mạnh hay không.' },
        { p: 'Tôi vẫn giữ phần thanh khoản vì những mã như HGM. Giá của nó đứng yên nên trông rất an toàn, nhưng 53,5% số phiên không có ai mua bán. Với người cho vay, một mã không bán được cũng nguy hiểm như một mã rớt giá.' },
        { h: 'Mười lăm cổ phiếu đã hủy niêm yết' },
        { p: 'Trong 60 phiên cuối trước khi bị hủy, các mã này nằm ở hạng D hoặc E 93,3% số phiên.' },
        { fig: 'vn4', alt: 'Màn hình kiểm tra sức chịu đựng với ba kịch bản', cap: 'Kiểm tra sức chịu đựng: ba kịch bản trên 5.000 tài khoản mô phỏng.' }
      ],
      [
        { list: ['5.000 tài khoản vay là dữ liệu mô phỏng. Chưa có công ty chứng khoán nào dùng thật.', 'Để dự báo mã bị cấm, một mô hình hồi quy đơn giản cho kết quả ngang quy trình phức tạp hơn của tôi.', 'Giá lấy từ nguồn công khai, chỉ hợp để nghiên cứu. Triển khai thật thì phải mua dữ liệu có bản quyền.', 'Đây là công cụ hỗ trợ quyết định, không phải lời khuyên đầu tư.'] },
        { h: 'Bước tiếp theo' },
        { p: 'Đo thêm một mục tiêu về thanh khoản, ví dụ số phiên không bán được, để so sánh điểm rủi ro với độ biến động một cách công bằng hơn.' }
      ]
    ]
  },
  'roundtrip-aml': {
    name: 'RoundTrip AML', lede: 'Tiền rời tài khoản A, sáu giờ sau quay về A.',
    intro: 'Hệ thống dò những vòng chuyển tiền như thế trong 5.078.345 giao dịch mô phỏng của IBM.',
    key: '63 con chim lạc là 63 vòng tiền ba chặng đã tìm được: đi từ A, qua B, qua C rồi về A.',
    alt: 'RoundTrip AML trên laptop',
    beats: [
      ['Vụ đáng ngờ nhất nằm trên cùng', 'Mỗi vòng tiền có điểm rủi ro từ 0 đến 100, chỉ tính bằng những gì đã biết tới lúc đó.'],
      ['Người điều tra thấy ngay lý do', 'Mỗi vụ có sơ đồ dòng tiền, từng yếu tố làm tăng điểm và chỗ ghi quyết định. NeoViet 360 cũng gửi giao dịch sang đây để kiểm tra.'],
      ['Xem 250 cảnh báo, bắt gần một nửa', 'Trên hai ngày mô hình chưa từng thấy, 500 cảnh báo đứng đầu chứa 443 trong 956 giao dịch rửa tiền.']
    ],
    facts: ['Phân tích nghiệp vụ, xử lý dữ liệu, dựng mô hình và sản phẩm', 'Python, PySpark, dbt, DuckDB, LightGBM, FastAPI, React', 'Đang chạy, dữ liệu mô phỏng'],
    panels: [
      [
        { p: 'Ngân hàng phải tìm và báo cáo giao dịch có dấu hiệu rửa tiền. Mỗi ngày có hàng triệu giao dịch, còn đội kiểm soát chỉ xem kỹ được vài trăm. Báo nhầm quá nhiều thì người xem mệt và bỏ lọt vụ thật.' },
        { p: 'Kẻ rửa tiền cũng không chuyển một khoản thật lớn. Họ dùng những cách khó thấy hơn:' },
        { people: [['Chuyển vòng', 'Tiền qua hai, ba tài khoản rồi quay về chủ cũ'], ['Chia nhỏ', 'Một tài khoản chuyển cho rất nhiều người trong một ngày'], ['Trung gian', 'Nhận từ nhiều nơi rồi chuyển đi ngay']] },
        { p: 'Vì vậy câu hỏi của tôi không phải là "mô hình chính xác bao nhiêu phần trăm". Câu hỏi là: trong vài trăm vụ xem được mỗi ngày, làm sao để càng nhiều vụ trúng càng tốt?' },
        { cmp: [['Lọc theo số tiền lớn', 'Lọc theo đường đi của tiền'], ['Danh sách dài, không thứ tự', 'Vụ đáng ngờ nhất nằm trên cùng'], ['Điểm số không giải thích được', 'Mỗi cảnh báo có lý do bằng lời']] },
        { fig: 'aml1', alt: 'Màn hình chính của RoundTrip AML với vòng tiền rủi ro cao nhất', cap: 'Bàn điều tra: vòng tiền có điểm cao nhất nằm ngay trên cùng.' }
      ],
      [
        { stories: [
          ['Là điều tra viên, tôi muốn hiểu vì sao một giao dịch bị cảnh báo, để viết báo cáo mà không phải đoán.', ['Mỗi giao dịch có tối đa ba lý do viết bằng câu thường', 'Lý do lấy từ chính mô hình, không do AI viết thêm']],
          ['Là trưởng nhóm tuân thủ, tôi muốn biết cần bao nhiêu người xem.', ['Đổi số vụ xem mỗi ngày thì số vụ bắt được đổi theo ngay', 'Kết quả hiện cả số tiền, không chỉ số vụ']],
          ['Là ngân hàng tích hợp, tôi muốn gửi giao dịch và nhận điểm ngay.', ['Gửi lại cùng một giao dịch không tạo ra vụ thứ hai', 'Loại tiền lạ bị từ chối, không bị quy đổi bừa']]
        ] },
        { h: 'Chỉ dùng quá khứ' },
        { p: 'Một vòng tiền chỉ được biết khi nó đã khép lại. Bản đầu tiên đếm cả những vòng xảy ra sau đó, tức là nhìn trước tương lai. Tôi sửa lại, chỉ đếm vòng đã khép trong 7 ngày trước. Kết quả còn tốt hơn: trong 200 vụ đứng đầu, 182 vụ là rửa tiền thật, trước đó là 175.' },
        { fig: 'aml2', alt: 'Chi tiết một vòng tiền: sơ đồ, các yếu tố tạo điểm, quyết định', cap: 'Chi tiết một vụ: dòng tiền, vì sao điểm cao, và chỗ ghi quyết định.' }
      ],
      [
        { flow: ['5.078.345 giao dịch thô', 'Sáu lớp làm sạch', '4.034.373 giao dịch', 'Luật và mô hình', 'Hàng đợi điều tra'] },
        { h: 'Bước không xóa dòng nào lại quan trọng nhất' },
        { p: 'Một bảng ghi mã ngân hàng là "010", bảng kia ghi "10". Nếu không bỏ số 0 đứng đầu, không một tài khoản nào trong 515.088 tài khoản ghép được với nhau, và hệ thống không báo lỗi gì cả.' },
        { h: 'Hai cách phát hiện chạy song song' },
        { p: 'Ba bộ luật dò ba cách rửa tiền đã nêu, không cần đáp án để học. Mô hình LightGBM chấm từng giao dịch bằng 70 đặc trưng, tất cả chỉ lấy từ quá khứ. Đối tác còn được so với danh sách trừng phạt của OFAC và Liên Hợp Quốc, cập nhật mỗi ngày.' },
        { h: 'Những lựa chọn chính' },
        { why: [
          ['PySpark cho phần nặng', 'Tìm vòng tiền phải ghép bảng bốn triệu dòng với chính nó hai, ba lần. Spark chia việc cho mọi nhân của máy.', 'Khó gỡ lỗi hơn pandas, và thừa nếu dữ liệu nhỏ.'],
          ['DuckDB cho phần phục vụ', 'Người dùng chỉ đọc khoảng 3 MB kết quả đã tính. DuckDB chạy ngay trong chương trình, không cần máy chủ riêng.', 'Không hợp khi nhiều người cùng ghi. Lúc đó tôi sẽ dùng PostgreSQL.'],
          ['dbt cho các bước biến đổi', 'Ai biết SQL cũng đọc được, và 38 bài kiểm tra canh dữ liệu sau mỗi lần chạy.', 'Thêm một công cụ phải học và bảo trì.']
        ] }
      ],
      [
        { p: 'Tôi thử trên hai ngày cuối của bộ dữ liệu, những ngày mô hình chưa từng thấy: 862.792 giao dịch, trong đó 956 là rửa tiền.' },
        { bars: 'Phần rửa tiền bắt được khi xem 250 cảnh báo mỗi ngày', unit: '%', rows: [['Chọn giao dịch lớn nhất', 0.4], ['Mô hình chỉ đếm số tài khoản giao dịch cùng', 14.2], ['Mô hình 70 đặc trưng', 46.3, 1]] },
        { p: 'Trong số cảnh báo đó, 88,6% là rửa tiền thật theo đáp án. Người điều tra ít khi mất công xem nhầm.' },
        { h: 'Một luật là chưa đủ' },
        { p: 'Chỉ dò chuyển vòng thì bắt được 5,1% số giao dịch rửa tiền. Thêm hai bộ luật cho chia nhỏ và trung gian, phần bắt được lên 14,2% mà tỷ lệ trúng không giảm. Cả ba gộp lại trúng gấp 23 lần cách chọn theo số tiền.' },
        { fig: 'aml3', alt: 'Hàng đợi cảnh báo và công cụ thử nguồn lực', cap: 'Thử nguồn lực: đổi số vụ xem mỗi ngày để thấy bắt được bao nhiêu.' }
      ],
      [
        { list: ['Dữ liệu do IBM mô phỏng và có sẵn đáp án. Ngân hàng thật không bao giờ có đáp án đầy đủ như vậy.', 'Sang một bộ dữ liệu khác có ít rửa tiền hơn, cũng xem 250 cảnh báo mỗi ngày, phần bắt được giảm từ 46% còn 22%.', 'Luật chuyển vòng chỉ khớp trọn 6 trong 54 vụ chuyển vòng được đánh dấu, vì nhiều vụ dài hơn ba chặng.', 'API chạy trên gói miễn phí. Nếu lâu không ai dùng, lần đầu có thể chờ khoảng nửa phút.'] },
        { h: 'Nếu đem vào ngân hàng thật' },
        { p: 'Việc đầu tiên là học lại trên dữ liệu của chính ngân hàng đó. Trong bộ mô phỏng, phần lớn tiền bẩn đi qua một kênh chuyển khoản duy nhất, và quy luật này chắc chắn không giữ nguyên ngoài đời.' }
      ]
    ]
  }
};
