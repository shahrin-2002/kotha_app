import { IconTile } from "../components/IconTile";

interface HomePageProps {
  onTaskSelect: (taskType: string) => void;
  promptText: string;
  sandbox?: boolean;
  onEnterSandbox?: () => void;
  disabled?: boolean;
}

export function HomePage({ onTaskSelect, promptText, sandbox, onEnterSandbox, disabled }: HomePageProps) {
  return (
    <div className="page">
      <p className="prompt-text">{promptText}</p>
      <div className="tile-grid">
        <IconTile
          icon="💸"
          label="টাকা পাঠান"
          onClick={() => onTaskSelect("send_money")}
        />
        <IconTile
          icon="🏧"
          label="ক্যাশ আউট"
          onClick={() => onTaskSelect("cash_out")}
        />
        <IconTile
          icon="📱"
          label="রিচার্জ"
          onClick={() => onTaskSelect("recharge")}
        />
        <IconTile
          icon="🧾"
          label="বিল দিন"
          onClick={() => onTaskSelect("pay_bill")}
        />
        <IconTile
          icon="💰"
          label="ব্যালেন্স"
          onClick={() => onTaskSelect("check_balance")}
        />
      </div>

      {!sandbox && onEnterSandbox && (
        <button
          className="sandbox-enter-btn"
          onClick={onEnterSandbox}
          disabled={disabled}
        >
          🧪 খেলাঘর মোডে অনুশীলন করুন
        </button>
      )}
    </div>
  );
}
