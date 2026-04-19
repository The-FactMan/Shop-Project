import { useRef, useState } from "react";
import useCustomMove from "../../hooks/useCustomMove";
import { postAdd } from "../../api/reviewApi";
import FetchingModal from "../common/FetchingModal";
import ResultModal from "../common/ResultModal";
import { useRecoilValue } from "recoil";
import signinState from "../../atoms/signinState";

const AddComponent = ({ pno, goBack }) => {
  const initState = {
    rno: 0,
    reviewContent: "",
    grade: 0,
    pno: 0,
    email: "",
    nickname: "",
    regdate: "",
    modDate: "",
  };

  const userInfo = useRecoilValue(signinState);

  const [review, setReview] = useState({ ...initState, pno: pno });
  const [fetching, setFetching] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const { moveToList } = useCustomMove();

  const handleStarHover = (rating) => setSelectedRating(rating);
  const handleStarClick = (rating) => {
    setSelectedRating(rating);
    setReview((prev) => ({ ...prev, grade: rating }));
  };

  const handleChangeReview = (e) => {
    const { name, value } = e.target;
    setReview((prev) => ({ ...prev, [name]: value }));
  };

  const closeModal = () => {
    setResult(null);
    moveToList({ page: 1 });
  };

  const handleClickAdd = () => {
    setFetching(true);
    postAdd(pno, review)
      .then((result) => {
        setResult(result.rno);
        setReview({ ...initState });
      })
      .catch((e) => {
        console.error("리뷰 등록 오류:", e);
      })
      .finally(() => setFetching(false));
  };

  return (
    <div className="w-full">
      {fetching && <FetchingModal />}
      {result && (
        <ResultModal
          title="리뷰 등록 완료"
          content="리뷰가 등록되었습니다."
          callbackFn={closeModal}
        />
      )}

      <div className="bg-white rounded-2xl border border-stone-100 p-6 space-y-5">
        {/* 별점 */}
        <div>
          <p className="text-sm font-medium text-stone-700 mb-3">평점</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <svg
                key={rating}
                xmlns="http://www.w3.org/2000/svg"
                fill={rating <= selectedRating ? "#f97316" : "#e7e5e4"}
                viewBox="0 0 24 24"
                className="w-8 h-8 cursor-pointer transition-colors"
                onMouseEnter={() => handleStarHover(rating)}
                onMouseLeave={() => handleStarHover(review.grade)}
                onClick={() => handleStarClick(rating)}
              >
                <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
              </svg>
            ))}
          </div>
        </div>

        {/* 이메일 */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">작성자 이메일</label>
          <input
            type="text"
            name="email"
            value={review.email}
            onChange={handleChangeReview}
            placeholder="이메일을 입력하세요"
            className="block w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors"
          />
        </div>

        {/* 리뷰 내용 */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">리뷰 내용</label>
          <textarea
            name="reviewContent"
            rows="5"
            value={review.reviewContent}
            onChange={handleChangeReview}
            placeholder="구매하신 상품은 어떠셨나요?"
            className="block w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-400 transition-colors resize-none"
          />
        </div>

        {/* 버튼 */}
        <div className="flex gap-3 justify-end">
          <button
            className="rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors"
            onClick={goBack}
          >
            취소
          </button>
          <button
            className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700 transition-colors"
            onClick={handleClickAdd}
          >
            리뷰 등록
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddComponent;
