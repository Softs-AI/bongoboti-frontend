import { FaOpencart } from "react-icons/fa";

interface Props {
  handleClick: () => void; // Specify the type for handleClick
}

export const OrderButtonVersionOne = ({ handleClick }: Props) => {
  return (
    <button
      className="bg-secondary flex items-center rounded-full border-2 border-dashed border-white px-8 py-4 text-2xl font-bold text-white transition-all duration-200 hover:scale-105 sm:text-3xl"
      onClick={handleClick}
      type="button"
    >
      <FaOpencart />
      <span className="ml-3">অর্ডার করুন</span>
    </button>
  );
};

export const OrderButtonVersionTwo = ({ handleClick }: Props) => {
  return (
    <button
      className="bg-secondary flex items-center rounded-full border-2 border-dashed border-gray-800 px-8 py-4 text-2xl font-bold text-gray-800 transition-all duration-200 hover:scale-105 sm:text-3xl"
      onClick={handleClick}
      type="button"
    >
      <FaOpencart />
      <span className="ml-3 mr-0 md:mr-3">অর্ডার করুন</span>
    </button>
  );
};

export const OrderButtonVersionthree = ({ handleClick }: Props) => {
  return (
    <button
      className=" border-secondary text-secondary flex items-center rounded-full border-2 border-dashed bg-white px-8 py-4 text-2xl font-bold transition-all duration-200 hover:scale-105 sm:text-3xl"
      onClick={handleClick}
      type="button"
    >
      <FaOpencart />
      <span className="ml-3">অর্ডার করুন</span>
    </button>
  );
};

export const OrderButtonVersionFour = ({ handleClick }: Props) => {
  return (
    <button
      className="group relative inline-block text-2xl sm:text-3xl"
      onClick={handleClick}
      type="button"
    >
      <span className="relative z-10 block overflow-hidden rounded-lg border-2 border-gray-900 px-6 py-4 font-medium leading-tight text-gray-800 transition-colors duration-300 ease-out group-hover:text-white">
        <span className="absolute inset-0 h-full w-full rounded-lg bg-gray-50 px-6 py-4"></span>
        <span className="ease absolute left-0 -ml-2 h-[260px] w-[260px] origin-top-right -translate-x-full translate-y-14 -rotate-90 bg-gray-900 transition-all duration-300 group-hover:-rotate-180"></span>
        <span className="relative flex items-center gap-x-2">
          <FaOpencart />
          অর্ডার করুন
        </span>
      </span>
      <span
        className="absolute bottom-0 right-0 -mb-1 -mr-1 h-16 w-full rounded-lg bg-gray-900 transition-all duration-200 ease-linear group-hover:mb-0 group-hover:mr-0"
        data-rounded="rounded-lg"
      ></span>
    </button>
  );
};
export const OrderButtonVersionFive = ({ handleClick }: Props) => {
  return (
    <button
      className="inline-flex gap-3 rounded-2xl bg-[#A2449A] px-8 
py-5 text-3xl font-black text-white transition-all 
duration-300 ease-in-out hover:scale-105 sm:text-5xl"
      onClick={handleClick}
      type="button"
    >
      অর্ডার করুন
    </button>
  );
};
