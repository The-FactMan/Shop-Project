import { useEffect, useState } from "react";
import useCustomLogin from "./../../hooks/useCustomLogin";
import { modifyMember } from "../../api/memberApi";
import ResultModal from "./../common/ResultModal";
import { useRecoilState, useRecoilValue } from "recoil";
import signinState from "../../atoms/signinState";
import FetchingModal from "../common/FetchingModal";
import { Link } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

const ModifyComponent = () => {
  const [member, setMember] = useRecoilState(signinState);
  const { moveToLogin } = useCustomLogin();
  const [result, setResult] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [errors, setErrors] = useState({});
  const signin = useRecoilValue(signinState);

  const handleAddressSearch = () => {
    new window.daum.Postcode({
      oncomplete: function (data) {
        setMember((prevState) => ({
          ...prevState,
          useraddress: data.address,
        }));
        setErrors((prev) => ({ ...prev, useraddress: "" }));
        document.querySelector("input[name='detailaddress']").focus();
      },
    }).open();
  };

  useEffect(() => {
    setMember((prevMember) => ({
      ...prevMember,
      pw: "",
      phone: prevMember.phone || "",
      birth: prevMember.birth || "",
    }));
  }, [setMember]);

  useEffect(() => {
    setMember((prevMember) => {
      if (!prevMember.birth || prevMember.birth.includes("-")) return prevMember;
      const b = prevMember.birth;
      return {
        ...prevMember,
        birth: `${b.slice(0, 4)}-${b.slice(4, 6)}-${b.slice(6, 8)}`,
      };
    });
  }, [setMember]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMember((prevState) => ({ ...prevState, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!member.pw || member.pw.length === 0) {
      newErrors.pw = "비밀번호를 입력해주세요.";
    } else if (member.pw.length > 20) {
      newErrors.pw = "비밀번호는 최대 20자까지 입력 가능합니다.";
    }

    if (member.nickname === "소셜회원") {
      newErrors.nickname = "닉네임을 변경해주세요.";
    } else if (!member.nickname || member.nickname.trim().length === 0) {
      newErrors.nickname = "닉네임을 입력해주세요.";
    }

    if (!member.phone) {
      newErrors.phone = "전화번호를 입력해주세요.";
    } else if (!member.phone.startsWith("01")) {
      newErrors.phone = "올바른 전화번호를 입력해주세요.";
    } else if (member.phone.length < 10 || member.phone.length > 11) {
      newErrors.phone = "전화번호는 10~11자리 숫자로 입력해주세요.";
    } else if (!/^\d+$/.test(member.phone)) {
      newErrors.phone = '숫자만 입력해주세요. ("-" 제외)';
    }

    if (!member.birth) {
      newErrors.birth = "생년월일을 입력해주세요.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(member.birth)) {
      newErrors.birth = "올바른 날짜 형식이 아닙니다.";
    } else {
      const [year, month, day] = member.birth.split("-").map(Number);
      if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
        newErrors.birth = "올바른 날짜를 입력해주세요.";
      } else if (new Date(member.birth) > new Date()) {
        newErrors.birth = "생년월일이 오늘 날짜를 초과할 수 없습니다.";
      }
    }

    if (!member.useraddress || member.useraddress.trim().length === 0) {
      newErrors.useraddress = "주소를 입력해주세요.";
    }
    if (!member.detailaddress || member.detailaddress.trim().length === 0) {
      newErrors.detailaddress = "상세주소를 입력해주세요.";
    }

    return newErrors;
  };

  const handleClickModify = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // 첫 번째 에러 필드로 스크롤
      const firstKey = Object.keys(newErrors)[0];
      document.querySelector(`input[name='${firstKey}']`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const formattedBirth = member.birth.replace(/-/g, "");
    const modifiedMember = { ...member, birth: formattedBirth };

    setFetching(true);
    modifyMember(modifiedMember)
      .then(() => {
        setFetching(false);
        setResult("Modified");
      })
      .catch((error) => {
        console.error("Modify failed:", error);
        setErrors({ submit: "회원정보를 수정하지 못했습니다. 잠시 후 다시 시도해주세요." });
        setFetching(false);
      });
  };

  const closeModal = () => {
    setResult(null);
    moveToLogin();
  };

  const inputBase =
    "block w-full rounded-xl border px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors";

  const inputClass = (field) =>
    `${inputBase} ${errors[field] ? "border-red-300 bg-red-50/30" : "border-stone-200"}`;

  return (
    <div className="bg-white min-h-screen">
      {fetching && <FetchingModal />}
      {result && (
        <ResultModal
          title="회원정보 수정"
          content="정보가 성공적으로 수정되었습니다."
          callbackFn={closeModal}
        />
      )}

      <div className="mx-auto max-w-lg px-4 sm:px-6 py-12 sm:py-16">
        {/* 로고 & 헤더 */}
        <div className="text-center mb-8">
          <Link to="/">
            <img className="mx-auto h-10 w-auto" src="/img/logo.png" alt="BelleAnge" />
          </Link>
          <div className="mt-6">
            {signin.social && (
              <span className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide">
                소셜 회원
              </span>
            )}
            <h1 className="text-2xl font-bold text-stone-900">회원정보 수정</h1>
            <p className="mt-1.5 text-sm text-stone-500">변경할 정보를 입력해주세요.</p>
          </div>
        </div>

        {/* 폼 카드 */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6 sm:p-8">
          <form onSubmit={handleClickModify} className="space-y-5">

            {/* 이메일 (읽기 전용) */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                이메일
              </label>
              <input
                name="email"
                type="text"
                value={member.email}
                readOnly
                className="block w-full rounded-xl border border-stone-100 bg-stone-50 px-4 py-3 text-sm text-stone-400 cursor-not-allowed"
              />
            </div>

            {/* 비밀번호 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                새 비밀번호
              </label>
              <input
                name="pw"
                type="password"
                value={member.pw}
                onChange={handleChange}
                placeholder="변경할 비밀번호를 입력하세요"
                className={inputClass("pw")}
              />
              {errors.pw && (
                <p className="mt-1.5 text-xs text-red-500">{errors.pw}</p>
              )}
            </div>

            {/* 닉네임 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                닉네임
              </label>
              <input
                name="nickname"
                type="text"
                value={member.nickname}
                onChange={handleChange}
                placeholder="닉네임을 입력하세요"
                className={inputClass("nickname")}
              />
              {errors.nickname && (
                <p className="mt-1.5 text-xs text-red-500">{errors.nickname}</p>
              )}
            </div>

            {/* 전화번호 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                전화번호
              </label>
              <input
                name="phone"
                type="text"
                value={member.phone}
                onChange={handleChange}
                placeholder="숫자만 입력 (예: 01012345678)"
                className={inputClass("phone")}
              />
              {errors.phone && (
                <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
              )}
            </div>

            {/* 생년월일 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                생년월일
              </label>
              <input
                name="birth"
                type="date"
                value={member.birth}
                onChange={handleChange}
                className={inputClass("birth")}
              />
              {errors.birth && (
                <p className="mt-1.5 text-xs text-red-500">{errors.birth}</p>
              )}
            </div>

            {/* 주소 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                주소
              </label>
              <div className="relative">
                <input
                  name="useraddress"
                  type="text"
                  onClick={handleAddressSearch}
                  onChange={handleChange}
                  value={member.useraddress}
                  readOnly
                  placeholder="클릭하여 주소를 검색하세요"
                  className={`${inputClass("useraddress")} cursor-pointer pr-10`}
                />
                <MagnifyingGlassIcon
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none"
                />
              </div>
              {errors.useraddress && (
                <p className="mt-1.5 text-xs text-red-500">{errors.useraddress}</p>
              )}
            </div>

            {/* 상세주소 */}
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                상세주소
              </label>
              <input
                name="detailaddress"
                type="text"
                onChange={handleChange}
                value={member.detailaddress}
                placeholder="상세주소를 입력하세요"
                className={inputClass("detailaddress")}
              />
              {errors.detailaddress && (
                <p className="mt-1.5 text-xs text-red-500">{errors.detailaddress}</p>
              )}
            </div>

            {/* 수정 버튼 */}
            <div className="pt-2">
              {errors.submit && (
                <p role="alert" className="mb-3 text-xs text-red-500">{errors.submit}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
              >
                수정 완료
              </button>
            </div>
          </form>
        </div>

        {/* 하단 링크 */}
        <p className="mt-6 text-center text-sm text-stone-400">
          <Link to="/" className="text-orange-500 hover:text-orange-600 font-medium transition-colors">
            홈으로 돌아가기
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ModifyComponent;
