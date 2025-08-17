class Passenger {
    private static nextId: number = 1
    public passengerId: number
    constructor(
        public name: string,
        public passportNumber: string
    ) {
        this.passengerId = Passenger.nextId++
    }

    getDetails(): string {
        return `PassengerID: ${this.passengerId}, Name: ${this.name}, Passport: ${this.passportNumber}`
    }
}

abstract class Flight {
    public bookedSeats: number = 0
    constructor(
        public flightNumber: string,
        public origin: string,
        public destination: string,
        public departureTime: Date,
        public capacity: number
    ) {}

    bookSeat(): void {
        if (!this.isFull()) {
            this.bookedSeats++
        }
    }

    isFull(): boolean {
        return this.bookedSeats >= this.capacity
    }

    abstract calculateBaggageFee(weight: number): number
}

class DomesticFlight extends Flight {
    calculateBaggageFee(weight: number): number {
        return weight * 50000 
    }
}

class InternationalFlight extends Flight {
    calculateBaggageFee(weight: number): number {
        return weight * 10 
    }
}

class Booking {
    private static nextId: number = 1
    public bookingId: number
    public totalCost: number

    constructor(
        public passenger: Passenger,
        public flight: Flight,
        public numberOfTickets: number,
        ticketPrice: number
    ) {
        this.bookingId = Booking.nextId++
        this.totalCost = ticketPrice * numberOfTickets
    }

    getBookingDetails(): string {
        return `BookingID: ${this.bookingId}, Passenger: ${this.passenger.name}, Flight: ${this.flight.flightNumber}, Tickets: ${this.numberOfTickets}, TotalCost: ${this.totalCost}`
    }
}

class GenericRepository<T> {
    private items: T[] = []

    add(item: T): void {
        this.items.push(item)
    }

    getAll(): T[] {
        return this.items
    }

    find(predicate: (item: T) => boolean): T | undefined {
        return this.items.find(predicate)
    }

    findIndex(predicate: (item: T) => boolean): number {
        return this.items.findIndex(predicate)
    }

    remove(predicate: (item: T) => boolean): void {
        this.items = this.items.filter(item => !predicate(item))
    }
}

class AirlineManager {
    private flightRepo = new GenericRepository<Flight>()
    private passengerRepo = new GenericRepository<Passenger>()
    private bookingRepo = new GenericRepository<Booking>()

    addFlight(flight: Flight): void {
        this.flightRepo.add(flight)
    }

    addPassenger(name: string, passportNumber: string): void {
        const p = new Passenger(name, passportNumber)
        this.passengerRepo.add(p)
    }

    createBooking(passengerId: number, flightNumber: string, numberOfTickets: number): Booking | null {
        const passenger = this.passengerRepo.find(p => p.passengerId === passengerId)
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber)

        if (!passenger || !flight || flight.isFull()) {
            alert("Lỗi: Không tìm thấy hành khách, chuyến bay hoặc chuyến bay đã đầy!")
            return null
        }

        const ticketPrice = flight instanceof DomesticFlight ? 1000000 : 2000000 
        const booking = new Booking(passenger, flight, numberOfTickets, ticketPrice)
        this.bookingRepo.add(booking)
        flight.bookSeat()
        return booking
    }

    cancelBooking(bookingId: number): void {
        const booking = this.bookingRepo.find(b => b.bookingId === bookingId)
        if (booking) {
            this.bookingRepo.remove(b => b.bookingId === bookingId)
        } else {
            alert("Không tìm thấy giao dịch để hủy!")
        }
    }

    listAvailableFlights(origin: string, destination: string): void {
        const flights = this.flightRepo.getAll()
            .filter(f => f.origin === origin && f.destination === destination && !f.isFull())
        if (flights.length === 0) {
            alert("Không có chuyến bay nào phù hợp!")
        } else {
            const result = flights.map(f => 
                `Số hiệu: ${f.flightNumber}, Từ: ${f.origin}, Đến: ${f.destination}, Giờ: ${f.departureTime.toLocaleString()}`)
                .join("\n")
            alert(`Danh sách chuyến bay còn trống:\n${result}`)
        }
    }

    listBookingsByPassenger(passengerId: number): void {
        const bookings = this.bookingRepo.getAll()
            .filter(b => b.passenger.passengerId === passengerId)
        if (bookings.length === 0) {
            alert("Không có vé nào được đặt cho hành khách này!")
        } else {
            const result = bookings.map(b => b.getBookingDetails()).join("\n")
            alert(`Danh sách vé đã đặt:\n${result}`)
        }
    }

    calculateTotalRevenue(): number {
        return this.bookingRepo.getAll()
            .reduce((sum, b) => sum + b.totalCost, 0)
    }

    countFlightsByType(): void {
        const flights = this.flightRepo.getAll()
        const result = flights.reduce((acc: any, f) => {
            const type = f instanceof DomesticFlight ? "Nội địa" : "Quốc tế"
            acc[type] = (acc[type] || 0) + 1
            return acc
        }, {})
        const output = Object.entries(result)
            .map(([type, count]) => `${type}: ${count} chuyến`)
            .join("\n")
        alert(`Thống kê số lượng chuyến bay:\n${output}`)
    }

    updateFlightTime(flightNumber: string, newDepartureTime: Date): void {
        const flight = this.flightRepo.find(f => f.flightNumber === flightNumber)
        if (flight) {
            flight.departureTime = newDepartureTime
            alert(`Cập nhật giờ bay cho chuyến ${flightNumber} thành công!`)
        } else {
            alert(`Không tìm thấy chuyến bay ${flightNumber}!`)
        }
    }

    getFlightPassengerList(flightNumber: string): void {
        const bookings = this.bookingRepo.getAll()
            .filter(b => b.flight.flightNumber === flightNumber)
            .map(b => b.passenger.name)
        if (bookings.length === 0) {
            alert(`Không có hành khách nào trên chuyến bay ${flightNumber}!`)
        } else {
            alert(`Danh sách hành khách trên chuyến bay ${flightNumber}:\n${bookings.join("\n")}`)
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
    } else {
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
        const parsedTime = new Date(departureTime)
        if (isNaN(parsedTime.getTime())) {
            alert("Định dạng giờ khởi hành không hợp lệ!")
            return
        }
        const flight = flightType?.toLowerCase() === "domestic"
            ? new DomesticFlight(flightNumber, origin, destination, parsedTime, capacity)
            : new InternationalFlight(flightNumber, origin, destination, parsedTime, capacity)
        airlineManager.addFlight(flight);
        alert("Thêm chuyến bay thành công!");
    } else {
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
    } else {
        alert(" Vui lòng nhập đầy đủ thông tin!");
    }
}

function cancelBookingUI() {
    const bookingId = parseInt(prompt("Nhập ID giao dịch cần hủy:") || "0");
    if (bookingId) {
        airlineManager.cancelBooking(bookingId);
        alert("Hủy vé (nếu có) thành công!");
    } else {
        alert("Vui lòng nhập ID hợp lệ!");
    }
}

function listAvailableFlightsUI() {
    const origin = prompt("Nhập điểm đi:");
    const destination = prompt("Nhập điểm đến:");
    if (origin && destination) {
        airlineManager.listAvailableFlights(origin, destination);
    } else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}

function listBookingsByPassengerUI() {
    const passengerId = parseInt(prompt("Nhập ID hành khách:") || "0");
    if (passengerId) {
        airlineManager.listBookingsByPassenger(passengerId);
    } else {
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
        const parsedTime = new Date(newTime)
        if (isNaN(parsedTime.getTime())) {
            alert("Định dạng giờ khởi hành không hợp lệ!")
            return
        }
        airlineManager.updateFlightTime(flightNumber, parsedTime);
    } else {
        alert("Vui lòng nhập đầy đủ thông tin!");
    }
}

function getFlightPassengerListUI() {
    const flightNumber = prompt("Nhập số hiệu chuyến bay:");
    if (flightNumber) {
        airlineManager.getFlightPassengerList(flightNumber);
    } else {
        alert("Vui lòng nhập số hiệu chuyến bay!");
    }
}

// Xuất ra global để index.html gọi được
(window as any).addPassengerUI = addPassengerUI;
(window as any).addFlightUI = addFlightUI;
(window as any).createBookingUI = createBookingUI;
(window as any).cancelBookingUI = cancelBookingUI;
(window as any).listAvailableFlightsUI = listAvailableFlightsUI;
(window as any).listBookingsByPassengerUI = listBookingsByPassengerUI;
(window as any).calculateTotalRevenueUI = calculateTotalRevenueUI;
(window as any).countFlightsByTypeUI = countFlightsByTypeUI;
(window as any).updateFlightTimeUI = updateFlightTimeUI;
(window as any).getFlightPassengerListUI = getFlightPassengerListUI;