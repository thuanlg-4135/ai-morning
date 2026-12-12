# AI Morning • 2026-12-12
## Lệnh chạy thành công, sao quy tắc của cả đội biến mất?

Bằng chứng của phép thử thu nhỏ trên Linux, lấy cảm hứng từ [Spec Kit #5810](https://github.com/github/spec-kit/issues/5810) và [PR #5812](https://github.com/github/spec-kit/pull/5812). Không phải lần chạy hai coding agent độc lập, không phải kiểm thử CLI đầy đủ hoặc Windows.

[Evidence ZIP](evidence.zip) chứa tiêu chí chốt trước, hai tệp baseline, script tái lập tạo hai bản sửa độc lập, nguồn phiên bản, log nguyên bản. Giải nén và chạy `python3 run.py` với Python 3 và Bash.

- Baseline: 3/9.
- Sửa phía phát LF: 9/9.
- Sửa phía nhận bằng cách bỏ CR cuối tên: 9/9.
- SHA-256 ZIP: `0fae1d6a657f04a988725dabdd466c7819eeaac9a21a5958c8aeb48b682699a8`.

Nguồn: [Spec Kit 1.5.0 bug triage](https://github.com/github/spec-kit/blob/v1.5.0/docs/reference/agentic-bugfix.md), [Superpowers 7.1.0](https://github.com/obra/superpowers/releases/tag/v7.1.0), [systematic-debugging 7.1.0](https://github.com/obra/superpowers/blob/v7.1.0/skills/systematic-debugging/SKILL.md). Bản sửa #5812 đã merge, chưa được xác nhận có trong release 1.5.0.

Chỉ lưu phụ lục. Bài chưa xuất bản vì chưa chạy được full build/QA; không sửa learning index hay Site runtime.
