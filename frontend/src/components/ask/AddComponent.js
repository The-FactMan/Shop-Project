import { useState } from "react";
import { postAdd } from "../../api/askApi";
import ResultModal from "../common/ResultModal";
import useCustomMove from "../../hooks/useCustomMove";
import signinState from "../../atoms/signinState";
import { useRecoilValue } from "recoil";

const initState = {
  title: "",
  text: "",
  password: "",
  writer: "",
  regDate: "",
  modDate: "",
};

const AddComponent = () => {
  const userInfo = useRecoilValue(signinState);

  const [ask, setAsk] = useState({
    ...initState,
    writer: userInfo.email || "",
  });

  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState(null);
  const { moveToList } = useCustomMove();

  const handleChangeAsk = (e) => {
    const { name, value } = e.target;
    setAsk((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleClickAdd = () => {
    const newErrors = {};
    if (!ask.title) newErrors.title = "제목을 입력해주세요.";
    if (!ask.writer) newErrors.writer = "이메일 정보가 없습니다. 로그인 상태를 확인해주세요.";
    if (!ask.text) newErrors.text = "내용을 입력해주세요.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    postAdd(ask)
      .then((result) => {
        setResult(result.ANO);
        setAsk({ ...initState, writer: userInfo.email || "" });
        setErrorMsg(null);
      })
      .catch(() => setErrorMsg("등록 중 오류가 발생했습니다. 다시 시도해주세요."));
  };

  const closeModal = () => {
    setResult(null);
    moveToList();
  };

  const inputClass = (field) =>
    `block w-full rounded-xl border px-4 py-3 text-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors ${
      errors[field] ? "border-red-300 bg-red-50" : "border-stone-200 bg-white"
    }`;

  return (
    <div className="bg-white min-h-screen w-full">
      {result && (
        <ResultModal
          title="문의 등록 완료"
          content="문의가 정상적으로 등록되었습니다."
          callbackFn={closeModal}
        />
      )}

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        {errorMsg && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {errorMsg}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-8 space-y-6">
          {/* 제목 */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              제목 <span className="text-red-400">*</span>
            </label>
            <input
              name="title"
              type="text"
              value={ask.title}
              placeholder="제목을 입력해주세요"
              onChange={handleChangeAsk}
              className={inputClass("title")}
            />
            {errors.title && <p className="mt-1.5 text-xs text-red-500">{errors.title}</p>}
          </div>

          {/* 작성자 */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">작성자</label>
            <input
              name="writer"
              type="text"
              value={ask.writer}
              readOnly
              className="block w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-400 cursor-not-allowed"
            />
            {errors.writer && <p className="mt-1.5 text-xs text-red-500">{errors.writer}</p>}
          </div>

          {/* 내용 */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              내용 <span className="text-red-400">*</span>
            </label>
            <textarea
              name="text"
              rows="8"
              value={ask.text}
              placeholder="문의 내용을 입력해주세요"
              onChange={handleChangeAsk}
              className={`${inputClass("text")} resize-none`}
            />
            {errors.text && <p className="mt-1.5 text-xs text-red-500">{errors.text}</p>}
          </div>

          {/* 비밀번호 */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              비밀번호
              <span className="ml-2 text-xs text-stone-400 font-normal">입력 시 비밀글로 등록됩니다</span>
            </label>
            <input
              name="password"
              type="password"
              value={ask.password}
              placeholder="비밀번호 (선택)"
              onChange={handleChangeAsk}
              className="block w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors"
            />
          </div>

          <p className="text-xs text-stone-400">
            <span className="text-red-400">*</span> 표시는 필수 입력 항목입니다.
          </p>
        </div>

        <div className="mt-6 flex gap-3 justify-end">
          <button
            type="button"
            className="rounded-xl border border-stone-200 px-6 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            onClick={moveToList}
          >
            취소
          </button>
          <button
            type="button"
            className="rounded-xl bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            onClick={handleClickAdd}
          >
            등록하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddComponent;
