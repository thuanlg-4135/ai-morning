# Khi thiết bị B kết nối lại, cảnh báo nào nên biến mất?

Mẫu Python 3.12.16 dùng thư viện chuẩn. Hai phiên coding agent độc lập dùng cùng một bản `audio.py` và cùng `test_audio.py`. Mỗi phiên áp dụng trực tiếp các skill đã cài. Bài đo hành vi trên bộ mô phỏng định tuyến âm thanh. Chrome và thiết bị âm thanh vật lý nằm ngoài phép thử.

## Tự chạy lại

Tải hai tệp [audio.py](audio.py) và [test_audio.py](test_audio.py) vào cùng một thư mục trống. Chạy lệnh trước khi sửa, sau đó thay đúng dòng dưới đây trong `reconnect` rồi chạy lại cùng lệnh.

```sh
python -m unittest -v
```

```diff
-        self.warnings.pop("A", None)
+        self.warnings.pop(device, None)
```

Mã SHA-256 của test trước và sau ở cả hai nhánh là `819476d5e6e52b3d6957f0d71c273200d3784b710d13b23cb84792a1a0b6a401`. Ba test đã được tác giả bài thực hành viết và chốt trước khi giao việc.

## Spec Kit 1.4.8, extension Bug Triage Workflow 1.0.2

Cài [Spec Kit tại commit phát hành](https://github.com/github/spec-kit/tree/4ffb98d96e958f51492544e31a6edeee2f029cfd). Chạy lệnh sau trong bản sao tạm của fixture. Dùng thư mục riêng cho lần thử vì `--force` cho phép thêm scaffolding vào thư mục đang có nội dung.

```sh
specify init --here --force --non-interactive --integration codex --extension bug --script py
```

Thông báo xác nhận phần cài đặt:

```text
Install extension: bug (Bug Triage Workflow v1.0.2 installed)
```

Áp dụng lần lượt các skill đã cài, với prompt tham khảo để nhập trong Codex:

```text
$speckit-bug-assess Output A must keep playing if B disconnects. Reconnecting B clears its warning and preserves unrelated warnings even if recovery repeats. Keep the acceptance tests unchanged. slug=audio-reconnect
$speckit-bug-fix slug=audio-reconnect
$speckit-bug-test slug=audio-reconnect
```

Trích stderr của lượt đầu (exit 1):

```text
AssertionError: {'B': 'disconnected'} != {}
AssertionError: {'B': 'disconnected'} != {'A': 'volume-limited'}
FAILED (failures=2)
```

Trích kết quả của bước kiểm chứng (exit 0):

```text
Ran 3 tests in 0.000s

OK
```

Ba tệp nhóm review nhận được là [assessment.md](assessment.md), [fix.md](fix.md) và [test.md](test.md).

## Superpowers 7.0.1, systematic-debugging

Phiên thứ hai mở và áp dụng [skill tại đúng commit](https://github.com/obra/superpowers/blob/2ce8aa15d05bd57213e6f746f953aafb7ded7a8b/skills/systematic-debugging/SKILL.md). Phiên này cũng dùng skill xác minh trước khi báo hoàn thành. Bản cài đã kiểm tra khớp mã blob của upstream. Chạy cùng lệnh unittest trước và sau khi sửa.

### Lần đầu, exit 1

```text
test_a_keeps_playing_while_b_is_missing (test_audio.Recovery.test_a_keeps_playing_while_b_is_missing) ... ok
test_b_returns_and_its_warning_clears (test_audio.Recovery.test_b_returns_and_its_warning_clears) ... FAIL
test_unrelated_a_warning_survives_repeated_b_recovery (test_audio.Recovery.test_unrelated_a_warning_survives_repeated_b_recovery) ... FAIL

======================================================================
FAIL: test_b_returns_and_its_warning_clears (test_audio.Recovery.test_b_returns_and_its_warning_clears)
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/tmp/superpowers-1207/test_audio.py", line 17, in test_b_returns_and_its_warning_clears
    self.assertEqual(state.warnings, {})
AssertionError: {'B': 'disconnected'} != {}
- {'B': 'disconnected'}
+ {}

======================================================================
FAIL: test_unrelated_a_warning_survives_repeated_b_recovery (test_audio.Recovery.test_unrelated_a_warning_survives_repeated_b_recovery)
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/tmp/superpowers-1207/test_audio.py", line 25, in test_unrelated_a_warning_survives_repeated_b_recovery
    self.assertEqual(state.warnings, {"A": "volume-limited"})
AssertionError: {'B': 'disconnected'} != {'A': 'volume-limited'}
- {'B': 'disconnected'}
+ {'A': 'volume-limited'}

----------------------------------------------------------------------
Ran 3 tests in 0.001s

FAILED (failures=2)
```

### Đổi vai hai thiết bị trước khi sửa

```python
from audio import Outputs
for target, other in [('B','A'), ('A','B')]:
    state = Outputs()
    state.warnings[other] = 'volume-limited'
    state.disconnect(target)
    state.reconnect(target)
    print(f'input={target} after reconnect:  playing={sorted(state.playing)} warnings={dict(sorted(state.warnings.items()))}')
```

Hai dòng kết nối lại trong log chẩn đoán:

```text
input=B after reconnect:  playing=['A', 'B'] warnings={'B': 'disconnected'}
input=A after reconnect:  playing=['A', 'B'] warnings={'B': 'volume-limited'}
```

### Sau khi sửa, exit 0

```text
test_a_keeps_playing_while_b_is_missing (test_audio.Recovery.test_a_keeps_playing_while_b_is_missing) ... ok
test_b_returns_and_its_warning_clears (test_audio.Recovery.test_b_returns_and_its_warning_clears) ... ok
test_unrelated_a_warning_survives_repeated_b_recovery (test_audio.Recovery.test_unrelated_a_warning_survives_repeated_b_recovery) ... ok

----------------------------------------------------------------------
Ran 3 tests in 0.000s

OK
```

Đơn vị thời gian trong output chỉ đo ba test Python. Bài này không đo thời gian làm việc của agent, token hoặc chi phí.

## Phiên bản và nguồn đối chiếu, ngày 07/12/2026

Khi thực hiện bài, Spec Kit đã [phát hành bản 1.4.8](https://github.com/github/spec-kit/releases/tag/v1.4.8) vào ngày 05/12 theo giờ Việt Nam. Một thay đổi trong bản này là [sửa cách so sánh chuỗi số với giá trị đúng/sai](https://github.com/github/spec-kit/pull/5629). Bản phát hành cũng cập nhật [mục Superpowers Implementation Bridge của danh mục cộng đồng](https://github.com/github/spec-kit/pull/5671).

Bản phát hành công khai mới nhất xác minh được của obra/superpowers là [7.0.2](https://github.com/obra/superpowers/releases/tag/v7.0.2). Môi trường thử nghiệm đã cài 7.0.1. Hai lượt so sánh trên trang báo dùng đúng những phiên bản được ghi trong mỗi mục thử nghiệm.
