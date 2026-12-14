import { SingleOrderDetails, TrackingHistory } from "@/Types/orderTypes";

interface Props {
  orderDetails: SingleOrderDetails;
}

const Tracking = ({ orderDetails }: Props) => {
  const history = [...(orderDetails?.trackingHistory ?? [])].reverse();

  return (
    <div className="mt-6">
      <h3 className="mb-4 text-base font-bold text-gray-800">
        Tracking History
      </h3>

      {history.length === 0 ? (
        <p className="text-sm text-gray-400">No tracking updates yet.</p>
      ) : (
        <div className="relative ml-4">
          {/* Vertical line */}
          <div className="absolute bottom-2 left-[7px] top-2 w-[2px] bg-gray-200" />

          <div className="flex flex-col gap-0">
            {history.map((single: TrackingHistory, index: number) => {
              const isFirst = index === 0;
              const date = new Date(single.time);

              return (
                <div
                  key={single._id || index}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {/* Dot */}
                  <div className="relative z-[1] mt-1 flex shrink-0">
                    <div
                      className={`h-4 w-4 rounded-full border-2 ${
                        isFirst
                          ? "border-green-500 bg-green-500"
                          : "border-gray-300 bg-white"
                      }`}
                    />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug ${
                        isFirst
                          ? "font-semibold text-gray-900"
                          : "font-medium text-gray-600"
                      }`}
                    >
                      {single.message}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(date)}{" "}
                      at{" "}
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(date)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracking;
