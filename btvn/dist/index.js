"use strict";
class Passenger {
    constructor(name, passportNumber) {
        this.name = name;
        this.passportNumber = passportNumber;
        this.passengerId = Passenger.nextId++;
    }
    getDetails() {
        return `PassengerID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`;
    }
}
Passenger.nextId = 1;
class Flight {
    constructor(flightNumber, origin, destination, departureTime, capacity) {
        this.flightNumber = flightNumber;
        this.origin = origin;
        this.destination = destination;
        this.departureTime = departureTime;
        this.capacity = capacity;
        this.bookedSeats = 0;
    }
    bookSeat() {
        if (!this.isFull()) {
            this.bookedSeats++;
        }
    }
    isFull() {
        return this.bookedSeats >= this.capacity;
    }
}
class DomesticFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 50000;
    }
}
class InternationalFlight extends Flight {
    calculateBaggageFee(weight) {
        return weight * 10;
    }
}
class Booking {
    constructor(passenger, flight, numberOfTickets, ticketPrice) {
        this.passenger = passenger;
        this.flight = flight;
        this.numberOfTickets = numberOfTickets;
        this.bookingId = Booking.nextId++;
        this.totalCost = ticketPrice * numberOfTickets;
    }
    getBookingDetails() {
        return `BookingID: ${this.bookingId}, Passenger: ${this.passenger.name}, Flight: ${this.flight.flightNumber}, Tickets: ${this.numberOfTickets}, TotalCost: ${this.totalCost}`;
    }
}
Booking.nextId = 1;
class GenericRepository {
    constructor() {
        this.items = [];
    }
    add(item) {
        this.items.push(item);
    }
    getAll() {
        return this.items;
    }
    find(predicate) {
        return this.items.find(predicate);
    }
    findIndex(predicate) {
        return this.items.findIndex(predicate);
    }
    remove(predicate) {
        this.items = this.items.filter(item => !predicate(item));
    }
}
class AirlineManager {
    constructor() {
        this.flightRepo = new GenericRepository();
        this.passengerRepo = new GenericRepository();
        this.bookingRepo = new GenericRepository();
    }
    addFlight(flight) {
        this.flightRepo.add(flight);
    }
    addPassenger(name, passportNumber) {
        const p = new Passenger(name, passportNumber);
        this.passengerRepo.add(p);
    }
    createBooking(passengerId, flightNumber, numberOfTickets) {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId);
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (!passenger || !flight || flight.isFull()) {
            alert("Lỗi: Không tìm thấy hành khách, chuyến bay hoặc chuyến bay đã đầy!");
            return null;
        }
        const ticketPrice = flight instanceof DomesticFlight ? 1000000 : 2000000;
        const booking = new Booking(passenger, flight, numberOfTickets, ticketPrice);
        this.bookingRepo.add(booking);
        flight.bookSeat();
        return booking;
    }
    cancelBooking(bookingId) {
        const booking = this.bookingRepo.find(b => b.bookingId === bookingId);
        if (booking) {
            this.bookingRepo.remove(b => b.bookingId === bookingId);
        }
        else {
            alert("Không tìm thấy giao dịch để hủy!");
        }
    }
    listAvailableFlights(origin, destination) {
        const flights = this.flightRepo.getAll()
            .filter(f => f.origin === origin && f.destination === destination && !f.isFull());
        if (flights.length === 0) {
            alert("Không có chuyến bay nào phù hợp!");
        }
        else {
            const result = flights.map(f => `Số hiệu: ${f.flightNumber}, Từ: ${f.origin}, Đến: ${f.destination}, Giờ: ${f.departureTime.toLocaleString()}`)
                .join("\n");
            alert(`Danh sách chuyến bay còn trống:\n${result}`);
        }
    }
    listBookingsByPassenger(passengerId) {
        const bookings = this.bookingRepo.getAll()
            .filter(b => b.passenger.passengerId === passengerId);
        if (bookings.length === 0) {
            alert("Không có vé nào được đặt cho hành khách này!");
        }
        else {
            const result = bookings.map(b => b.getBookingDetails()).join("\n");
            alert(`Danh sách vé đã đặt:\n${result}`);
        }
    }
    calculateTotalRevenue() {
        return this.bookingRepo.getAll()
            .reduce((sum, b) => sum + b.totalCost, 0);
    }
    countFlightsByType() {
        const flights = this.flightRepo.getAll();
        const result = flights.reduce((acc, f) => {
            const type = f instanceof DomesticFlight ? "Nội địa" : "Quốc tế";
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {});
        const output = Object.entries(result)
            .map(([type, count]) => `${type}: ${count} chuyến`)
            .join("\n");
        alert(`Thống kê số lượng chuyến bay:\n${output}`);
    }
    updateFlightTime(flightNumber, newDepartureTime) {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber);
        if (flight) {
            flight.departureTime = newDepartureTime;
            alert(`Cập nhật giờ bay cho chuyến ${flightNumber} thành công!`);
        }
        else {
            alert(`Không tìm thấy chuyến bay ${flightNumber}!`);
        }
    }
    getFlightPassengerList(flightNumber) {
        const bookings = this.bookingRepo.getAll()
            .filter(b => b.flight.flightNumber === flightNumber)
            .map(b => b.passenger.name);
        if (bookings.length === 0) {
            alert(`Không có hành khách nào trên chuyến bay ${flightNumber}!`);
        }
        else {
            alert(`Danh sách hành khách trên chuyến bay ${flightNumber}:\n${bookings.join("\n")}`);
        }
    }
}
const airlineManager = new AirlineManager();
function addPassengerUI() {
    const name = prompt("Nhập tên hành khách:");
    const passportNumber = prompt("Nhập số hộ chiếu:");
    if (name && passportNumber) {
        airlineManager.addPassenger(name, passportNumber);
        alert("Thêm hành khách thành công!");
    }
    else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}
function addFlightUI() {
    const flightType = prompt("Loại chuyến bay (domestic/international):");
    const flightNumber = prompt("Số hiệu chuyến bay:");
    const origin = prompt("Điểm đi:");
    const destination = prompt("Điểm đến:");
    const capacity = parseInt(prompt("Sức chứa:") || "0");
    const departureTime = prompt("Giờ khởi hành (yyyy-mm-dd hh:mm):");
    if (flightNumber && origin && destination && capacity && departureTime) {
        const parsedTime = new Date(departureTime);
        if (isNaN(parsedTime.getTime())) {
            alert("Định dạng giờ khởi hành không hợp lệ!");
            return;
        }
        const flight = (flightType === null || flightType === void 0 ? void 0 : flightType.toLowerCase()) === "domestic"
            ? new DomesticFlight(flightNumber, origin, destination, parsedTime, capacity)
            : new InternationalFlight(flightNumber, origin, destination, parsedTime, capacity);
        airlineManager.addFlight(flight);
        alert("Thêm chuyến bay thành công!");
    }
    else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}
function createBookingUI() {
    const passengerId = parseInt(prompt("Nhập ID hành khách:") || "0");
    const flightNumber = prompt("Nhập số hiệu chuyến bay:");
    const numberOfTickets = parseInt(prompt("Nhập số lượng vé:") || "0");
    if (passengerId && flightNumber && numberOfTickets) {
        const booking = airlineManager.createBooking(passengerId, flightNumber, numberOfTickets);
        if (booking) {
            alert("Đặt vé thành công!\n" + booking.getBookingDetails());
        }
    }
    else {
        alert(" Vui lòng nhập đầy đủ thông tin!");
    }
}
function cancelBookingUI() {
    const bookingId = parseInt(prompt("Nhập ID giao dịch cần hủy:") || "0");
    if (bookingId) {
        airlineManager.cancelBooking(bookingId);
        alert("Hủy vé (nếu có) thành công!");
    }
    else {
        alert("Vui lòng nhập ID hợp lệ!");
    }
}
function listAvailableFlightsUI() {
    const origin = prompt("Nhập điểm đi:");
    const destination = prompt("Nhập điểm đến:");
    if (origin && destination) {
        airlineManager.listAvailableFlights(origin, destination);
    }
    else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}
function listBookingsByPassengerUI() {
    const passengerId = parseInt(prompt("Nhập ID hành khách:") || "0");
    if (passengerId) {
        airlineManager.listBookingsByPassenger(passengerId);
    }
    else {
        alert(" Vui lòng nhập ID hợp lệ!");
    }
}
function calculateTotalRevenueUI() {
    const total = airlineManager.calculateTotalRevenue();
    alert("Tổng doanh thu: " + total + " VND");
}
function countFlightsByTypeUI() {
    airlineManager.countFlightsByType();
}
function updateFlightTimeUI() {
    const flightNumber = prompt("Nhập số hiệu chuyến bay:");
    const newTime = prompt("Nhập giờ bay mới (yyyy-mm-dd hh:mm):");
    if (flightNumber && newTime) {
        const parsedTime = new Date(newTime);
        if (isNaN(parsedTime.getTime())) {
            alert("Định dạng giờ khởi hành không hợp lệ!");
            return;
        }
        airlineManager.updateFlightTime(flightNumber, parsedTime);
    }
    else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}
function getFlightPassengerListUI() {
    const flightNumber = prompt("Nhập số hiệu chuyến bay:");
    if (flightNumber) {
        airlineManager.getFlightPassengerList(flightNumber);
    }
    else {
        alert("Vui lòng nhập số hiệu chuyến bay!");
    }
}
// Xuất ra global để index.html gọi được
window.addPassengerUI = addPassengerUI;
window.addFlightUI = addFlightUI;
window.createBookingUI = createBookingUI;
window.cancelBookingUI = cancelBookingUI;
window.listAvailableFlightsUI = listAvailableFlightsUI;
window.listBookingsByPassengerUI = listBookingsByPassengerUI;
window.calculateTotalRevenueUI = calculateTotalRevenueUI;
window.countFlightsByTypeUI = countFlightsByTypeUI;
window.updateFlightTimeUI = updateFlightTimeUI;
window.getFlightPassengerListUI = getFlightPassengerListUI;
