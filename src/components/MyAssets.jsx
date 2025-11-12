import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import UserBottomNavigation from "./UserBottomNavigation";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import withdraw from '../images/withdraw.png';
import deposit from '../images/deposit.png';
import './messagesForUsers.css';
import './myAssets.css';

const assets = [
  { name: "USDT", img: "https://s2.coinmarketcap.com/static/img/coins/64x64/825.png" },
  { name: "ETH", img: "https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png" },
  { name: "BTC", img: "https://s3.coinmarketcap.com/static-gravity/image/6fbea0356edd48a4a68a4b877195443c.png" },
  { name: "USDC", img: "https://s3.coinmarketcap.com/static-gravity/image/5a8229787b5e4c809b5914eef709b59a.png" },
  { name: "DAI", img: "https://s3.coinmarketcap.com/static-gravity/image/47f58ac1aa854d448df91ea0e6fbfe6f.png" }
];

// Фиксированные цены для активов (в USD)
// Фиксированные цены для активов (в USD)
const assetPrices = {
  BTC: 103471,  // Цена 1 BTC в USD
  ETH: 3485,   // Цена 1 ETH в USD
  USDT: 1,     // Цена 1 USDT в USD (обычно 1:1)
  USDC: 1,     // Цена 1 USDC в USD (обычно 1:1)
  DAI: 1       // Цена 1 DAI в USD (обычно 1:1)
};


const assetsDatas = [
  { textName: "withdraw", img: withdraw, link: "/assets/withdraw" },
  { textName: "recharge", img: deposit, link: "/assets/deposit" },
];

const MyAssets = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Exchange");
  const [isVisible, setIsVisible] = useState(true);
  const [balances, setBalances] = useState({});
  const [loadingBalances, setLoadingBalances] = useState(true);
  const [message, setMessage] = useState(""); // Состояние для сообщения
  const [loadingMessage, setLoadingMessage] = useState(true); // Состояние для индикатора загрузки
  const [isModalOpen, setIsModalOpen] = useState(false); // 3482.95Состояние для отображения модального окна

  // Получение CSRF токена
  const getCsrfToken = async () => {
    const res = await axios.get('http://192.168.123.14:5000/api/auth/csrf-token', {
      withCredentials: true,
    });
    return res.data.csrfToken;
  };

  // Получение cookie
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

  // Функция для получения баланса с сервера
  const fetchBalances = async () => {
    setLoadingBalances(true);
    try {
      const token = getCookie('token');
      const csrfToken = await getCsrfToken();
      const res = await axios.get("http://192.168.123.14:5000/api/binance/user/balance", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'csrf-token': csrfToken,
        },
        withCredentials: true,
      });

      setBalances(res?.data?.balance || {});
    } catch (err) {
      console.error("Ошибка получения балансов:", err);
      setBalances({});
    } finally {
      setLoadingBalances(false);
    }
  };

  // Функция для получения сообщения от администратора
  const fetchMessage = async () => {
    try {
      const token = getCookie('token');
      const csrfToken = await getCsrfToken();
      const res = await axios.get(`http://192.168.123.14:5000/admin/getMessage/${user?.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'csrf-token': csrfToken,
        },
        withCredentials: true,
      });

      // Логируем полученные данные, чтобы увидеть, что сервер возвращает
      console.log('Server response:', res.data);

      if (res.data && res.data.message && res.data.message !== localStorage.getItem('lastAdminMessage')) {
        setMessage(res.data.message); // Если сообщение не равно последнему полученному, показываем новое
        setIsModalOpen(true);
        localStorage.setItem('lastAdminMessage', res.data.message); // Сохраняем сообщение в localStorage
      }
    } catch (err) {
      console.error("Ошибка получения сообщения:", err);
      setMessage(""); // Если ошибка - очищаем
    } finally {
      setLoadingMessage(false);
    }
  };

  // Обновление балансов и цен каждые 10 секунд
  useEffect(() => {
    fetchBalances();
    const interval = setInterval(() => {
      fetchBalances();
    }, 10000); // обновление каждые 10 сек
    return () => clearInterval(interval);
  }, []);

  // Обновляем сообщение при загрузке компонента
  useEffect(() => {
    if (user?.id) {
      fetchMessage(); // Загружаем сообщение с сервера
    }
  }, [user?.id]);

  // Обработчик клика по вкладке
  const handleTabClick = (tab) => setActiveTab(tab);

  // Переключение видимости баланса
  const toggleVisibility = () => setIsVisible(!isVisible);

  // Функция для получения баланса по активу
  const getBalance = (assetName) => {
    const balance = balances?.[assetName]; // Получаем баланс для конкретного актива
    return isVisible ? (balance || 0).toFixed(2) : "****.**"; // Показываем либо значение баланса, либо скрытое значение
  };

  // Функция для подсчета общей стоимости активов
  const getTotalValue = () => {
    let totalValue = 0;
    Object.keys(balances).forEach((asset) => {
      const balance = balances[asset];
      const price = assetPrices[asset]; // Получаем цену для актива
      if (balance && price) {
        totalValue += balance * price; // Умножаем баланс на цену
      }
    });
    return totalValue.toFixed(2);
  };

  // Закрытие модального окна и отправка запроса для удаления сообщения
  const closeModal = async () => {
    setIsModalOpen(false);

    if (message) { // Если есть сообщение
        try {
            const token = getCookie('token');
            const csrfToken = await getCsrfToken();

            // Отправляем запрос на удаление сообщения с сервера
            await axios.delete('http://192.168.123.14:5000/admin/deleteMessage', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'csrf-token': csrfToken,
                },
                data: {
                    userId: user.id, // Отправляем ID текущего пользователя
                    message: message, // Отправляем само сообщение
                },
                withCredentials: true,
            });

            // Очищаем сообщение на фронте и в localStorage
            setMessage('');
            localStorage.setItem('lastAdminMessage', ''); // Убираем сообщение из localStorage
        } catch (err) {
            console.error("Ошибка при удалении сообщения:", err);
        }
    }
};

  return (
    <div className="container">
      <div className="header">
        <div className="header-content">
          <div className="title">My assets</div>
          <div className="empty-space"></div>
        </div>

        <div className="asset-valuation">
          <div style={{ display: "flex", alignItems: "center" }}>
            <p>Asset valuation</p>
            <span className="eye-icon" onClick={toggleVisibility}>
              {isVisible ? "👁️" : "👁️‍🗨️"}
            </span>
          </div>
          <div className="valuation-amount">
            {loadingBalances ? (
              <div style={{ color: 'white' }}>****.**</div>
            ) : (
              isVisible ? (
                getTotalValue()
              ) : "****.**"
            )}
          </div>
          <p className="valuation-estimate">
            ≈ {isVisible ? "$" + getTotalValue() : "$****.**"}
          </p>
        </div>
      </div>

      {/* Модальное окно с сообщением */}
      {isModalOpen && (
        <div className="modal-overlay_for_users">
          <div className="modal-content_for_users">
            <h3 className="modal-content_for_users_h3">Message from Admin:</h3>
            <p className="close-btn_for_users_p">{message}</p>
            <button onClick={closeModal} className="close-btn_for_users">Close</button>
          </div>
        </div>
      )}

      <div className="action-buttons">
        {assetsDatas?.map((action) => (
          <NavLink
            key={action?.textName}
            to={action?.link}
            className={({ isActive }) => isActive ? "action active-link" : "action"}
          >
            <img src={action?.img} alt={action?.textName} />
            <div>
              {action?.textName.charAt(0).toUpperCase() + action?.textName.slice(1)}
            </div>
          </NavLink>
        ))}
      </div>

      <div className="account-section">
        <div className="asset-list">
          {assets.map((asset) => (
            <div key={asset?.name} className="asset-item">
              <div className="asset-info">
                <img src={asset?.img} alt={asset?.name} />
                <p>{asset?.name}</p>
              </div>
              <div className="asset-balance">
                <div className="asset_balance_title">
                  Available balance: {getBalance(asset?.name)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <UserBottomNavigation user={user} />
    </div>
  );
};

export default MyAssets;
