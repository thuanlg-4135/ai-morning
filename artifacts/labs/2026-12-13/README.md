# Phụ lục ngày 13/12/2026

Chạy `python run.py` (Python 3.13.5, Git 2.47.3). Script tạo kho Git và worktree tạm bằng tempfile, không chạm kho làm việc của người dùng và không cần mạng. Dữ liệu mẫu và các tiêu chí nằm trong script. `output.jsonl` ghi 18 kết quả stdout của lượt chạy cuối. Mỗi tình huống được chạy riêng trên từng worktree. Kết quả: path-only 3/6, ancestry-only 4/6, combined 6/6. Combined thêm kiểm tra nội dung chính xác, không chỉ ghép hai kiểm tra trước.

Nguồn: https://github.com/github/spec-kit/blob/v1.5.0/templates/commands/plan.md (blob d559e517ae59bb3e664b59b528372444baac4626); https://github.com/obra/superpowers/blob/v7.1.0/skills/using-git-worktrees/SKILL.md (blob 6c582179f7859f267ff34de225828f69dd208430). Path-only là kiểm tra tác giả tự thiết kế lấy cảm hứng từ cấu trúc tài liệu; ancestry-only là thực hiện thủ công logic kiểm tra lịch sử trong skill. Không phải benchmark framework, không có hai coding agent. Không đo runtime hoặc token.

QA: GitHub connector đọc được nhánh sites-editions, index.json chỉ có bài series 07/12. Git clone/ls-remote lỗi DNS; Site lỗi DNS; Node 22.16.0, không có codex hoặc claude executable; Aevra workspace_list lỗi nội bộ. Chưa chạy build, chưa đăng bài.
