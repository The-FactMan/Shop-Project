import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ResultModal from "../common/ResultModal";
import FetchingModal from "./../common/FetchingModal";
import useCustomLogin from "../../hooks/useCustomLogin";
import { joinPost } from "../../api/memberApi";
import { Switch } from "@headlessui/react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

const initState = {
  email: "",
  pw: "",
  nickname: "",
  phone: "",
  birth: "",
  useraddress: "",
  detailaddress: "",
  social: false,
  roleNames: [],
};

const JoinComponent = () => {
  const [joinParam, setJoinParam] = useState({ ...initState });
  const [fetching, setFetching] = useState(false);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);
  const { moveToLogin } = useCustomLogin();
  const navigate = useNavigate();

  const handleAddressSearch = () => {
    new window.daum.Postcode({
      oncomplete: function (data) {
        setJoinParam((prev) => ({ ...prev, useraddress: data.address }));
        document.querySelector("input[name='detailaddress']").focus();
      },
    }).open();
  };

  const handleChangeJoin = (e) => {
    let { name, value } = e.target;
    if (name === "birth" && value) {
      value = value.split("-").join("");
    }
    setJoinParam((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!joinParam.email) {
      newErrors.email = "이메일을 입력해주세요.";
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(joinParam.email)) {
      newErrors.email = "올바른 이메일 형식이 아닙니다.";
    }

    if (!joinParam.pw) newErrors.pw = "비밀번호를 입력해주세요.";
    if (!joinParam.nickname) newErrors.nickname = "닉네임을 입력해주세요.";

    if (!joinParam.phone) {
      newErrors.phone = "전화번호를 입력해주세요.";
    } else if (!joinParam.phone.startsWith("01")) {
      newErrors.phone = "올바른 전화번호를 입력해주세요.";
    } else if (joinParam.phone.length < 10 || joinParam.phone.length > 11) {
      newErrors.phone = "전화번호는 10~11자리 숫자로 입력해주세요.";
    } else if (!/^\d+$/.test(joinParam.phone)) {
      newErrors.phone = '전화번호는 숫자만 입력해주세요. ("-" 제외)';
    }

    if (!joinParam.birth) {
      newErrors.birth = "생년월일을 입력해주세요.";
    } else {
      const year = parseInt(joinParam.birth.substring(0, 4));
      const month = parseInt(joinParam.birth.substring(4, 6)) - 1;
      const day = parseInt(joinParam.birth.substring(6, 8));
      const birthDate = new Date(year, month, day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (year < 1900 || year > 2100 || month < 0 || month > 11 || day < 1 || day > 31) {
        newErrors.birth = "올바른 날짜 형식이 아닙니다.";
      } else if (birthDate > today) {
        newErrors.birth = "입력하신 날짜가 현재 날짜를 초과합니다.";
      }
    }

    if (!joinParam.useraddress) newErrors.useraddress = "주소를 입력해주세요.";
    if (!joinParam.detailaddress) newErrors.detailaddress = "상세주소를 입력해주세요.";
    if (!agreed) newErrors.agreed = "약관에 동의해야 합니다.";

    return newErrors;
  };

  const handleClickJoin = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setFetching(true);
    joinPost(joinParam)
      .then((data) => {
        setResult(data.result);
        navigate("/member/login");
      })
      .catch((error) => {
        console.error("Join failed:", error);
        if (error.response?.status === 409) {
          setErrors({ email: error.response.data.msg });
          document.querySelector("input[name='email']")?.focus();
        } else {
          setErrors({ submit: "가입하지 못했습니다. 잠시 후 다시 시도해주세요." });
        }
      })
      .finally(() => setFetching(false));
  };

  const closeModal = () => {
    setResult(null);
    moveToLogin();
  };

  const inputClass = (field) =>
    `block w-full rounded-xl border px-4 py-3 text-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors ${
      errors[field] ? "border-red-400 bg-red-50" : "border-stone-200 bg-white"
    }`;

  const fields = [
    { name: "email", label: "이메일", type: "text", placeholder: "example@email.com" },
    { name: "pw", label: "비밀번호", type: "password", placeholder: "비밀번호를 입력해주세요" },
    { name: "nickname", label: "닉네임", type: "text", placeholder: "닉네임을 입력해주세요" },
    { name: "phone", label: "전화번호", type: "text", placeholder: "01012345678 (숫자만)" },
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-center py-12 px-4">
      {fetching && <FetchingModal />}
      {result && (
        <ResultModal
          title="회원가입을 축하합니다"
          content={`${result} 가입 완료`}
          callbackFn={closeModal}
        />
      )}

      <div className="mx-auto w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/">
            <img className="mx-auto h-10 w-auto" src="/img/logo.png" alt="BelleAnge" />
          </Link>
          <h2 className="mt-6 text-2xl font-bold text-stone-900">회원가입</h2>
          <p className="mt-2 text-sm text-stone-500">
            이미 계정이 있으신가요?{" "}
            <Link to="/member/login" className="font-semibold text-orange-500 hover:text-orange-600">
              로그인
            </Link>
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-8">
          <form onSubmit={handleClickJoin} className="space-y-5">
            {fields.map(({ name, label, type, placeholder }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">{label}</label>
                <input
                  name={name}
                  type={type}
                  placeholder={placeholder}
                  onChange={handleChangeJoin}
                  className={inputClass(name)}
                />
                {errors[name] && (
                  <p className="mt-1.5 text-xs text-red-500">{errors[name]}</p>
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">생년월일</label>
              <input
                name="birth"
                type="date"
                onChange={handleChangeJoin}
                className={inputClass("birth")}
              />
              {errors.birth && <p className="mt-1.5 text-xs text-red-500">{errors.birth}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">주소</label>
              <div className="relative">
                <input
                  name="useraddress"
                  type="text"
                  placeholder="클릭하여 주소를 검색하세요"
                  onClick={handleAddressSearch}
                  onChange={handleChangeJoin}
                  value={joinParam.useraddress}
                  readOnly
                  className={`${inputClass("useraddress")} cursor-pointer pr-10`}
                />
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
              </div>
              {errors.useraddress && <p className="mt-1.5 text-xs text-red-500">{errors.useraddress}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">상세 주소</label>
              <input
                name="detailaddress"
                type="text"
                placeholder="상세 주소를 입력해주세요"
                onChange={handleChangeJoin}
                className={inputClass("detailaddress")}
              />
              {errors.detailaddress && <p className="mt-1.5 text-xs text-red-500">{errors.detailaddress}</p>}
            </div>

            <div className="flex items-start gap-3 pt-2">
              <Switch
                checked={agreed}
                onChange={(val) => {
                  setAgreed(val);
                  if (val) setErrors((prev) => ({ ...prev, agreed: "" }));
                }}
                className={`${agreed ? "bg-orange-500" : "bg-stone-200"} flex w-10 flex-none cursor-pointer rounded-full p-0.5 ring-1 ring-inset ring-stone-900/5 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500`}
              >
                <span className="sr-only">약관 동의</span>
                <span
                  className={`${agreed ? "translate-x-4" : "translate-x-0"} h-5 w-5 transform rounded-full bg-white shadow ring-1 ring-stone-900/5 transition duration-200`}
                />
              </Switch>
              <span className="text-sm text-stone-600 leading-6">
                <a href="#" className="font-semibold text-orange-500 hover:text-orange-600">
                  개인정보 처리방침
                </a>
                에 동의합니다.
              </span>
            </div>
            {errors.agreed && <p className="text-xs text-red-500">{errors.agreed}</p>}
            {errors.submit && <p role="alert" className="text-xs text-red-500">{errors.submit}</p>}

            <button
              type="submit"
              className="w-full rounded-xl bg-stone-900 py-3.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors mt-2"
            >
              {fetching ? "처리 중..." : "회원가입"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinComponent;
