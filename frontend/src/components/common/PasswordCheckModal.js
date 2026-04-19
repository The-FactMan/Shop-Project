import { useState } from "react";
import { LockClosedIcon } from "@heroicons/react/20/solid";

const PasswordCheckModal = ({
  moveToRead,
  listData,
  selectAno,
  show,
  onClose,
}) => {
  const [userPassword, setUserPassword] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    setUserPassword(value);
    if (error) setError("");
  };

  const handleConfirmPw = () => {
    if (userPassword.length !== 4) {
      setError("비밀번호는 4자리입니다.");
      return;
    }
    const selectPost = listData.dtoList.find((post) => post.ano === selectAno);
    if (selectPost && selectPost.password === userPassword) {
      moveToRead(selectAno);
    } else {
      setError("비밀번호가 일치하지 않습니다.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleConfirmPw();
    if (e.key === "Escape") onClose();
  };

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="px-7 pt-7 pb-5 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
              <LockClosedIcon className="w-5 h-5 text-stone-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">비밀글입니다</h2>
              <p className="text-xs text-stone-400 mt-0.5">
                4자리 비밀번호를 입력해주세요.
              </p>
            </div>
          </div>
        </div>

        {/* 입력 영역 */}
        <div className="px-7 py-6">
          <input
            type="password"
            maxLength={4}
            placeholder="비밀번호 4자리"
            value={userPassword}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            autoFocus
            className={`block w-full rounded-xl border px-4 py-3 text-center text-lg font-bold tracking-[0.5em] text-stone-900 placeholder:text-stone-300 placeholder:tracking-normal placeholder:text-sm placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors ${
              error ? "border-red-300 bg-red-50" : "border-stone-200 bg-stone-50"
            }`}
          />
          {error && (
            <p className="mt-2 text-xs text-red-500 text-center">{error}</p>
          )}
        </div>

        {/* 버튼 */}
        <div className="px-7 pb-7 flex gap-3">
          <button
            className="flex-1 rounded-xl border border-stone-200 py-3 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            onClick={onClose}
          >
            취소
          </button>
          <button
            className="flex-1 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            onClick={handleConfirmPw}
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasswordCheckModal;
