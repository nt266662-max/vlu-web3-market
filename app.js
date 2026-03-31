const CONTRACT_ADDRESS = "0x7437cac68f1c1cdda36e4737f48caaa9d8a4117f";

const ABI = [
    {
        "inputs": [
            { "internalType": "string", "name": "_name", "type": "string" },
            { "internalType": "uint256", "name": "_price", "type": "uint256" }
        ],
        "name": "listOrder",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "uint256", "name": "_itemId", "type": "uint256" }
        ],
        "name": "buyItem",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "itemCount",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

let signer;
let contract;

async function connectWallet() {
    if (!window.ethereum) {
        alert("Cài MetaMask đi bro!");
        return false;
    }

    const provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    return true;
}

async function generateMarketQR() {

    if (!contract) {
        const ok = await connectWallet();
        if (!ok) return;
    }

    const name = document.getElementById('itemName').value;
    const priceInput = document.getElementById('itemPrice').value.replace(',', '.');
    const qrContainer = document.getElementById('qrcode');
    const qrInfo = document.getElementById('qrInfo');

    // Validate
    if (!name || !priceInput || isNaN(priceInput)) {
        qrInfo.innerText = "Nhập dữ liệu hợp lệ!";
        return;
    }

    try {
        qrInfo.innerText = "🚀 Đang gửi giao dịch...";

        const priceInWei = ethers.utils.parseEther(priceInput);
        const tx = await contract.listOrder(name, priceInWei);

        qrInfo.innerText = "⛏ Đang mining...";
        await tx.wait();

        const count = await contract.itemCount();
        const itemId = count.toString();

        qrContainer.innerHTML = "";

        // 🔥 LINK WEB (QUAN TRỌNG)
        const domain = "bumpy-boxes-punch.loca.lt"; // 👉 đổi sang vercel nếu có

        // 🔥 detect mobile
        const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);

        let link;

        if (isMobile) {
            // 👉 mobile mở MetaMask
            link = `https://metamask.app.link/dapp/${domain}/pay.html?id=${itemId}&price=${priceInput}&contract=${CONTRACT_ADDRESS}`;
        } else {
            // 👉 pc mở bình thường
            link = `https://${domain}/pay.html?id=${itemId}&price=${priceInput}&contract=${CONTRACT_ADDRESS}`;
        }

        new QRCode(qrContainer, {
            text: link,
            width: 250,
            height: 250
        });

        qrInfo.innerText = `Quét QR thanh toán ID #${itemId}`;

    } catch (err) {
        console.error(err);
        qrInfo.innerText = "❌ Lỗi giao dịch!";
    }
}