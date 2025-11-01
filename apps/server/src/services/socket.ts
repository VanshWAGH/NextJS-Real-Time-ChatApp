import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

class SocketService {
    private _io: Server;

    constructor(httpServer: HttpServer){
        console.log("Init SocketServer");
        this._io = new Server(httpServer, {
            cors: {
                allowedHeaders: ["*"],
                origin: "*",
            }
        });
    }

    public initListeners(){
        const io = this.io;

        console.log("Init Socket Listener...");

        io.on("connect", (socket)=>{
            console.log(`New socket connected: ${socket.id}`);

            socket.on('event:message', async({message}: {message: string}) => {
                console.log(`New Message received: ${message}`);
                io.emit('event:message', {message: message});
            });
        });
    }

    get io(){
        return this._io;
    }
}

export default SocketService;