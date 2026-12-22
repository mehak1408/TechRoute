## OSI and TCP/IP models
The **OSI model** is a seven-layer conceptual framework used to understand how data moves between networked systems. Each layer has a defined responsibility and provides services to the layer above it. The **TCP/IP model** is the practical architecture used by the Internet. It groups some OSI layers together, but the two models describe many of the same networking functions.

|OSI layer|Examples|TCP/IP layer|
|-|-|-|
|Application, Presentation, Session|HTTP, DNS, TLS (commonly placed here)|Application|
|Transport|TCP, UDP|Transport|
|Network|IP, routers|Internet|
|Data link, Physical|Ethernet, switches, cables|Link|

The OSI layers, from top to bottom, are Application, Presentation, Session, Transport, Network, Data Link and Physical. The Application layer provides network services to applications; Presentation deals with data representation, encryption and compression concepts; Session manages communication sessions; Transport provides end-to-end delivery; Network handles logical addressing and routing; Data Link handles local frame delivery; and Physical transmits raw bits over a medium.

When data is sent, each layer adds its own control information in a process called **encapsulation**. At the receiver, the corresponding layers remove and interpret that information, called **decapsulation**. The units are commonly described as data, segment/datagram, packet, frame and bits as information moves down the stack.

## TCP vs UDP
TCP and UDP are transport-layer protocols that allow applications to communicate between processes using port numbers. They have different goals, so the best choice depends on the application's requirements.

TCP is reliable and ordered with flow and congestion control. It establishes a connection, numbers bytes, acknowledges received data and retransmits lost data. It also uses a sliding window to manage how much data can be in flight. These mechanisms add overhead and can increase latency, but they provide a dependable byte stream.

UDP has low overhead (DNS, video, games). It sends independent datagrams without establishing a connection or guaranteeing delivery, order or duplicate protection. Applications that need reliability can implement selected mechanisms themselves. UDP is useful when low latency or application-level control is more important than automatic retransmission.

|TCP|UDP|
|-|-|
|Connection-oriented|Connectionless|
|Reliable, ordered byte stream|Best-effort datagrams|
|Flow and congestion control|No built-in flow control or congestion control|
|More protocol overhead|Smaller header and lower overhead|
|Common in web pages, email and file transfer|Common in DNS, real-time media and games|

TCP's three-way handshake establishes a connection:

```
Client --SYN-------> Server
Client <--SYN+ACK--- Server
Client --ACK-------> Server
```

Closing normally uses FIN and ACK in each direction. **Flow control** protects the receiver; **congestion control** protects the network. Flow control prevents a sender from overwhelming the receiving application or its buffers. Congestion control adjusts sending behaviour to avoid overloading the network.

## IP addressing and subnetting
An **IP address** identifies a network interface logically so packets can be routed between networks. IPv4 addresses are 32 bits and are commonly written as four decimal octets, while IPv6 addresses are 128 bits and are written in hexadecimal groups. An address contains a network portion and a host/interface portion, determined by the prefix length or subnet mask.

- IPv4 is 32 bits, IPv6 is 128 bits. **NAT** lets private hosts share a public address.
- A `/26` leaves 6 host bits: 64 addresses, 62 usable. The 64 addresses include the network and broadcast addresses in a conventional IPv4 subnet.
- **ARP** maps IPv4 to MAC on a local network; **DHCP** assigns addresses.

A **subnet mask** identifies which IPv4 bits represent the network prefix. CIDR notation expresses the number of leading network bits, such as `/24`. Subnetting divides a larger address block into smaller networks, improving address organization and limiting broadcast domains. The network address identifies the subnet, and the broadcast address is used to reach all hosts on a conventional IPv4 subnet.

Private IPv4 ranges are commonly used inside organizations and are not directly routed on the public Internet. NAT translates private addresses to public addresses at a network boundary. IPv6 has a much larger address space and does not use broadcast; it uses multicast and anycast for corresponding communication patterns.

## DNS and HTTP
**DNS (Domain Name System)** translates human-readable domain names into information such as IP addresses. A client may first check browser, operating-system or local resolver caches. If the answer is not cached, a recursive resolver can query DNS hierarchy components, including root, top-level-domain and authoritative name servers. DNS records include A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server) and TXT records.

**HTTP (Hypertext Transfer Protocol)** is an application-layer protocol used to exchange requests and responses between clients and servers. A request includes a method, path, headers and sometimes a body. A response includes a status code, headers and sometimes a body. HTTP is stateless at the protocol level; cookies, tokens or sessions can be used by applications to maintain user state.

What happens when you open a URL:

```
cache -> DNS lookup -> TCP (or QUIC) -> TLS -> HTTP request -> response -> render
```

|Status|Meaning|
|-|-|
|2xx|Success|
|3xx|Redirect or not modified|
|401 / 403|Not authenticated / not allowed|
|5xx|Server error|

GET is safe and idempotent; PUT and DELETE are idempotent; POST generally isn't. HTTP/3 runs on QUIC over UDP. A safe method is intended not to change server state, while an idempotent method has the same intended effect when repeated. Status codes are grouped into 1xx informational, 2xx success, 3xx redirection, 4xx client error and 5xx server error.

## HTTPS and security
**HTTPS** is HTTP carried over TLS. TLS protects communication against eavesdropping and tampering and helps the client verify the server's identity. It is widely used for websites, APIs and other Internet services.

TLS gives encryption, integrity and server authentication. Certificates prove identity; asymmetric cryptography sets up shared symmetric keys for the data. During a TLS handshake, the client and server negotiate protocol parameters, authenticate the server using its certificate, and establish shared session keys. Symmetric encryption is then used for efficient protection of application data.

A digital certificate binds a public key to an identity and is signed by a trusted certificate authority. Browsers validate the certificate chain, validity period and requested hostname. A certificate warning may indicate an expired, untrusted or mismatched certificate, or an interception attempt.

Other important security concepts:
- **Authentication** verifies who a user or server is.
- **Authorization** determines what an authenticated identity is allowed to do.
- **Hashing** creates a fixed-size digest and is commonly used for integrity checks and password storage when paired with a suitable password-hashing algorithm.
- **Digital signatures** help verify message authenticity and integrity.
- **Firewalls** filter network traffic according to security rules.
- **Least privilege** gives users and services only the permissions they need.

## Network devices and topologies
Network devices connect hosts and forward data at different layers. Their behaviour determines how frames and packets move through a network.

|Device|Layer|Forwards using|
|-|-|-|
|Hub|Physical|Repeats to all ports|
|Switch|Data link|MAC address|
|Router|Network|IP address|

A **hub** repeats incoming electrical or optical signals to all other ports and does not learn addresses. A **switch** learns MAC addresses and forwards Ethernet frames to the appropriate port, reducing unnecessary traffic. A **router** connects different IP networks and selects a next hop using its routing table. A wireless access point connects wireless clients to a network.

Topologies: star (central point of failure), bus, ring, mesh (redundant but costly). A switch splits **collision domains**; a router splits **broadcast domains**. In a star topology, devices connect to a central switch or hub. Mesh networks provide multiple paths, improving resilience but increasing cost and configuration complexity. A bus uses a shared backbone, while a ring connects devices in a loop.

## Error control and sliding window
Network links can experience bit errors, frame loss, duplication or corruption. Error detection adds redundant information so the receiver can determine whether data may have been damaged. Error control may detect errors and request retransmission, or in some systems correct errors without retransmission.

- Detection: parity, checksum, **CRC**.
- **Stop-and-wait**: one unacknowledged frame. The sender waits for an acknowledgement before sending the next frame. It is simple but can waste link capacity when propagation delay is large.
- **Go-Back-N**: resend from the lost frame onward. The sender can have several outstanding frames, but when a frame is lost or damaged it retransmits that frame and later frames in the window.
- **Selective Repeat**: resend only missing frames; receiver buffers. It is more efficient when errors are rare but needs more buffering and careful sequence-number management.

A **sliding window** allows multiple frames or bytes to be sent before acknowledgements arrive. The window advances as acknowledgements are received. Sequence numbers help identify frames and detect duplicates. The receiver's window determines what it can accept, while the sender's window limits outstanding data.

Parity adds a bit to make the number of 1s even or odd and detects some errors, but it cannot detect every multi-bit error. A checksum adds groups of data and is used in several protocols. CRC treats data as a polynomial and is particularly effective at detecting common burst errors.

## TCP reliability and congestion control
TCP provides a reliable, ordered byte stream on top of IP. It divides application data into segments, assigns sequence numbers, and uses acknowledgements to indicate which bytes have been received. It detects missing data and retransmits when necessary. TCP also handles duplicate segments and delivers data to the application in order.

Sequence numbers and ACKs detect loss; timeouts or three duplicate ACKs trigger retransmission. Acknowledgements may be cumulative, meaning an ACK confirms receipt of all bytes up to a particular point. TCP uses checksums to detect corruption, and the receiver advertises a window to communicate available buffer space.

TCP congestion control estimates how much data the network can safely carry. The congestion window limits unacknowledged data in flight, while the receiver window provides flow control. The sender is constrained by the smaller of the congestion window and receiver window.

```
slow start (window grows exponentially)
  -> threshold -> congestion avoidance (linear)
  -> loss      -> window reduced
```

In **slow start**, the congestion window grows rapidly as acknowledgements arrive. After reaching a threshold, **congestion avoidance** generally increases it more gradually. When congestion is inferred from packet loss or other signals, TCP reduces its sending rate. Exact algorithms vary across TCP implementations.

**TIME_WAIT** lets late segments expire and the final ACK be resent. It is a TCP connection state that helps prevent delayed segments from an old connection from being mistaken for a new connection using the same address and port combination.

## Routing protocols
**Routing** is the process of selecting paths for packets to travel between networks. A router maintains a routing table containing destination prefixes, next hops, outgoing interfaces and metrics. Routes may be directly connected, statically configured or learned dynamically through routing protocols.

|Protocol|Type|Note|
|-|-|-|
|RIP|Distance vector|Hop count, max 15|
|OSPF|Link state|Dijkstra shortest paths|
|BGP|Path vector|Between autonomous systems|

- **RIP** exchanges distance information with neighbours and uses hop count as its metric. A maximum of 15 hops is considered reachable; 16 means unreachable.
- **OSPF** is a link-state interior gateway protocol. Routers build a view of network topology and use Dijkstra's algorithm to calculate shortest paths.
- **BGP** exchanges reachability information between autonomous systems and uses path attributes and policy to select routes. It is central to Internet inter-domain routing.

Routers choose the **longest prefix match**. TTL stops packets looping forever. Longest prefix match selects the most specific matching route in the routing table. IPv4 TTL and IPv6 Hop Limit are decreased as packets pass through routers; when the value reaches zero, the packet is discarded to prevent indefinite circulation.

## Cookies, sessions, REST and WebSockets
HTTP is stateless, so each request is independent unless an application adds a mechanism to associate requests with a user or session. A **cookie** is a small piece of data stored by the browser and sent with matching requests. A **session** commonly stores user-related state on the server and uses a session identifier in a cookie to connect requests to that state.

- HTTP is stateless. A **cookie** is stored by the browser; a **session** keeps state on the server.
- Cookie flags: `HttpOnly`, `Secure`, `SameSite`.
- **REST**: resources as URLs, standard methods, stateless requests.
- **WebSocket**: persistent two-way connection, useful for chat.
- A **CDN** caches content near users; a **load balancer** spreads requests.

`HttpOnly` prevents ordinary JavaScript from reading a cookie, reducing some cookie-theft risks from cross-site scripting. `Secure` instructs the browser to send the cookie only over secure connections. `SameSite` controls when cookies are sent with cross-site requests and helps reduce cross-site request forgery risks.

REST is an architectural style, not a specific protocol. RESTful APIs commonly use HTTP methods such as GET, POST, PUT, PATCH and DELETE, and represent resources through URLs. WebSockets begin with an HTTP handshake and then provide a persistent full-duplex channel, allowing either side to send messages without a new HTTP request for each update.

A **Content Delivery Network (CDN)** stores cached copies of content at geographically distributed locations, reducing latency and origin-server load. A **load balancer** distributes incoming traffic among multiple backend servers and may perform health checks, TLS termination and routing based on configured rules.
