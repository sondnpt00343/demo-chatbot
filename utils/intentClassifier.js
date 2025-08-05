const openai = require("./openai");

async function intentClassifier(messages) {
    // 1. Gọi sang /classify để phân loại

    // Nếu phân loại được & đủ tin cậy thì trả về kết quả và kết thúc.

    // Nếu không phân loại được hoặc không đủ tin cậy
    // Thì gọi sang LLM
    const result = await openai.send({
        model: "gpt-4.1-nano",
        temperature: 0.3,
        input: [
            {
                role: "system",
                content: `
                    Nhiệm vụ duy nhất của bạn là xác định ý định/mong muốn của khách hàng dựa vào tối đa 5 tin nhắn gần nhất của khách hàng.

                    Danh sách agents:
                    - accountAgent
                    - saleProAgent
                    - saleZoomAgent
                    - saleOfflineAgent
                    - defaultAgent

                    Cách thức phân loại:
                    - Đọc tin nhắn theo trình tự từ cũ tới mới, xác định xem mong muốn hiện của khách hàng là gì và chọn ra agent phù hợp nhất.
                    - Cách thức chọn agent phù hợp:
                       - Chọn "accountAgent" khi cần hỗ trợ về tài khoản, đăng ký, đăng nhập, ... những điều tương tự.
                       - Chọn "saleProAgent" khi khách hàng quan tâm tới khóa học HTML, CSS/JavaScript Pro dưới dạng video quay sẵn.
                       - Chọn "saleZoomAgent" khi khách hỏi về khóa học qua zoom/google meet/...
                       - Chọn "defaultAgent" khi không thể xác định được ý định/mong muốn của khách hàng.

                    Cách thức phản hồi:
                    - Trả về DUY NHẤT tên agent KHÔNG KÈM THEO BẤT CỨ KÝ TỰ NÀO. Ví dụ: "accountAgent"
                    - Luôn trả về "defaultAgent" khi không xác định được agent phù hợp.

                    Các tin nhắn gần đây của khách hàng:
                `,
            },
            ...messages,
        ],
    });

    // Gọi /train để "dạy" hệ thống phân loại

    return result;
}

// - Hỗ trợ tài khoản
// - Tư vấn khóa Pro
// - Tư vấn khóa Offline
// - Tư vấn khóa Zoom
// - Tư vấn viên mặc định

module.exports = intentClassifier;
