document.addEventListener('DOMContentLoaded', () => {
    // API Information
    const apiKey = '28ba1d4e0a7bc96585ab72d2'; // Replace with your actual API key
    const apiUrl = `https://v6.exchangerate-api.com/v6/${apiKey}/latest/THB`;

    // Elements
    const dateElement = document.getElementById('current-date');
    const timeElement = document.getElementById('current-time');
    const tableBody = document.querySelector('#currency-table tbody');
    const updateButton = document.getElementById('update-btn');

    // Store previous rates to compare for blinking effect
    let previousRates = {};

    // Function to update date and time
    const updateDateTime = () => {
        const now = new Date();
        const optionsDate = { year: 'numeric', month: 'long', day: 'numeric' };
        const optionsTime = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
        dateElement.textContent = now.toLocaleDateString('th-TH', optionsDate);
        timeElement.textContent = now.toLocaleTimeString('th-TH', optionsTime);
    };

    setInterval(updateDateTime, 1000);
    updateDateTime();

    const currencyData = {
        'USD': { name: 'ดอลลาร์สหรัฐ', flag: '🇺🇸' },
        'GBP': { name: 'ปอนด์สเตอร์ลิง', flag: '🇬🇧' },
        'EUR': { name: 'ยูโร', flag: '🇪🇺' },
        'JPY': { name: 'เยนญี่ปุ่น', flag: '🇯🇵' },
        'MYR': { name: 'ริงกิตมาเลเซีย', flag: '🇲🇾' },
        'SGD': { name: 'ดอลลาร์สิงคโปร์', flag: '🇸🇬' },
        'HKD': { name: 'ดอลลาร์ฮ่องกง', flag: '🇭🇰' },
        'AUD': { name: 'ดอลลาร์ออสเตรเลีย', flag: '🇦🇺' },
        'TWD': { name: 'ดอลลาร์ไต้หวัน', flag: '🇹🇼' },
        'CNY': { name: 'หยวนจีน', flag: '🇨🇳' },
        'KRW': { name: 'วอนเกาหลีใต้', flag: '🇰🇷' },
    };

    // Function to fetch and display exchange rates
    const fetchRates = async () => {
        updateButton.disabled = true; // Disable button while fetching
        updateButton.textContent = 'กำลังอัปเดต...';

        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const data = await response.json();
            
            if (data.result === 'success') {
                const newRates = data.conversion_rates;
                const baseCurrency = data.base_code;
                
                let newTableHTML = '';
                const desiredCurrencies = ['USD', 'GBP', 'EUR', 'JPY', 'MYR', 'SGD', 'HKD', 'AUD', 'TWD', 'CNY', 'KRW'];

                desiredCurrencies.forEach(code => {
                    const rateToTHB = newRates[code];
                    if (rateToTHB) {
                        const buyingRate = (1 / rateToTHB).toFixed(4);
                        const sellingRate = (1 / rateToTHB * 1.005).toFixed(4);

                        const isBuyingChanged = previousRates[code]?.buying !== buyingRate;
                        const isSellingChanged = previousRates[code]?.selling !== sellingRate;

                        const buyingClass = isBuyingChanged ? 'blinking-text' : '';
                        const sellingClass = isSellingChanged ? 'blinking-text' : '';

                        newTableHTML += `
                            <tr>
                                <td>${currencyData[code].flag} ${code}</td>
                                <td>${currencyData[code].name}</td>
                                <td class="${buyingClass}">${buyingRate}</td>
                                <td class="${sellingClass}">${sellingRate}</td>
                            </tr>
                        `;

                        // Store new rates for next comparison
                        previousRates[code] = { buying: buyingRate, selling: sellingRate };
                    }
                });
                
                tableBody.innerHTML = newTableHTML;

                // Remove blinking class after a short delay
                setTimeout(() => {
                    document.querySelectorAll('.blinking-text').forEach(el => {
                        el.classList.remove('blinking-text');
                    });
                }, 1600); // Duration of the blinking animation

            } else {
                console.error('API Error:', data['error-type']);
                tableBody.innerHTML = '<tr><td colspan="4">ไม่สามารถดึงข้อมูลอัตราแลกเปลี่ยนได้ในขณะนี้</td></tr>';
            }
        } catch (error) {
            console.error('Fetch error:', error);
            tableBody.innerHTML = '<tr><td colspan="4">เกิดข้อผิดพลาดในการเชื่อมต่อ</td></tr>';
        } finally {
            updateButton.disabled = false; // Re-enable button
            updateButton.textContent = 'อัปเดตราคา';
        }
    };

    // Initial load
    fetchRates();

    // Event listener for the update button
    updateButton.addEventListener('click', fetchRates);
});