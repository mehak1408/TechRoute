## Processes and threads
A **process** is a program that is currently running. It has its own address space, operating-system resources, and process control information. Examples include a browser, a music player, or a code editor running as separate processes. A **thread** is the smallest unit of CPU execution inside a process. A process can contain one or more threads, and threads belonging to the same process share resources such as code, data, and heap memory.

A process is generally more isolated from other processes. If one process crashes, other processes can usually continue running. Threads are lighter because they share much of the process's memory, so creating and switching between threads is usually less expensive. However, a faulty thread can corrupt shared data or crash the entire process. Shared memory also means that threads need synchronization when accessing common resources.

| | Process | Thread |
|-|-|-|
|Memory|Own address space|Shares code, data, heap|
|Switch cost|Higher|Lower|
|Crash impact|Usually isolated|Can kill the whole process|
|Communication|Usually requires IPC mechanisms|Can communicate through shared memory|
|Resource ownership|Own process resources|Uses resources of its process|

A process moves through states during its lifetime. A typical state model is:

```
New -> Ready <-> Running -> Terminated
         ^         |
         +- Waiting <-+
```

- **New:** The process is being created.
- **Ready:** It is in memory and waiting for CPU time.
- **Running:** Its instructions are currently being executed.
- **Waiting/Blocked:** It is waiting for an event, such as I/O completion.
- **Terminated:** It has finished or has been stopped.

A **context switch** occurs when the CPU stops executing one process or thread and starts another. The operating system saves the current execution state and restores the next one. Context switching enables multitasking, but it also creates overhead because the CPU spends time switching rather than executing application instructions.

## CPU scheduling
CPU scheduling is the operating system activity of selecting a process from the ready queue and allocating the CPU to it. Its goals include good CPU utilization, high throughput, low waiting time, low turnaround time, and reasonable response time. A scheduler may be preemptive, where a running process can be interrupted, or non-preemptive, where it keeps the CPU until it blocks or finishes.

- **FCFS (First Come First Served):** Processes execute in arrival order. It is simple and non-preemptive, but a long process at the front can make short processes wait. This is called the *convoy effect*.
- **SJF (Shortest Job First):** The process with the smallest next CPU burst is selected. It gives a low average waiting time when burst lengths are known, but long jobs may starve.
- **SRTF (Shortest Remaining Time First):** The preemptive version of SJF. A newly arrived process can interrupt the running process if it has a shorter remaining burst.
- **Round Robin:** Each process gets a fixed time quantum. If it does not finish, it returns to the ready queue. It is useful for time-sharing systems. A very small quantum causes excessive context switching; a very large quantum behaves more like FCFS.
- **Priority Scheduling:** The highest-priority ready process runs first. Low-priority processes may starve, so **aging** gradually increases the priority of waiting processes.

Important timing measures:
- **Arrival time:** When a process enters the ready queue.
- **Burst time:** CPU time required by the process.
- **Completion time:** Time at which the process finishes.
- **Turnaround time:** Completion time minus arrival time.
- **Waiting time:** Turnaround time minus burst time.
- **Response time:** First time the process gets CPU minus arrival time.

**Example:** bursts 5, 3, 1 arriving together. FCFS waits 0, 5, 8 (avg 4.33). SJF waits 0, 1, 4 (avg 1.67). This illustrates why SJF can reduce average waiting time when burst lengths are known. In practice, operating systems estimate CPU bursts because the exact future burst is not known.

## Synchronization
Synchronization coordinates concurrent processes or threads that access shared data. Without proper coordination, the final result may depend on the order in which operations happen. This is called a **race condition**. For example, if two threads read the same bank balance, add different amounts, and write their results without coordination, one update may overwrite the other.

A **critical section** is the part of a program that accesses shared resources. A correct solution should satisfy:
- **Mutual exclusion:** At most one process or thread executes the critical section for a particular resource at a time.
- **Progress:** If no one is in the critical section and some processes want to enter, the choice of the next process should not be postponed indefinitely.
- **Bounded waiting:** A process should not wait forever while others repeatedly enter the critical section.

A **mutex** is a lock that allows only one thread to own a protected section at a time. The owner normally unlocks it. A **semaphore** is an integer synchronization variable operated on using atomic wait and signal operations. A binary semaphore can coordinate one resource; a counting semaphore can represent several identical available resources.

|Mutex|Semaphore|
|-|-|
|Locked and released by owner|Counter; any thread may signal|
|One holder|Up to N holders|
|Primarily protects a critical section|Can control access to a resource pool or signal events|

Other synchronization tools include monitors, condition variables, read-write locks, and atomic operations. A **spinlock** repeatedly checks a lock instead of sleeping; it can be useful for very short waits but wastes CPU time if held for long.

## Deadlock
A **deadlock** is a situation in which a group of processes is permanently blocked because each process is waiting for a resource held by another process in the group. For example, P1 may hold R1 and wait for R2, while P2 holds R2 and waits for R1.

All four Coffman conditions must hold simultaneously for a deadlock to be possible:
1. **Mutual exclusion:** At least one resource is non-shareable.
2. **Hold and wait:** A process holds one resource while requesting another.
3. **No preemption:** Resources cannot be forcibly taken away; they are released voluntarily.
4. **Circular wait:** A circular chain exists in which each process waits for a resource held by the next process.

```
P1 holds R1, wants R2
P2 holds R2, wants R1
```

Deadlocks can be handled in several ways:
- **Prevention:** Design the system so at least one necessary condition cannot occur. For example, impose a global order on resource acquisition to prevent circular wait.
- **Avoidance:** Grant a request only if the resulting state remains safe. The **Banker's algorithm** is a classic avoidance method and requires information about maximum resource needs.
- **Detection and recovery:** Allow deadlocks to occur, detect them using resource-allocation or wait-for graphs, and recover by terminating processes or taking resources back where possible.
- **Ignore:** Some general-purpose systems may ignore rare deadlocks if prevention or detection costs more than the expected impact.

A **safe state** is one in which there is at least one order of process completion that allows every process to obtain its remaining resources and finish. An unsafe state is not necessarily deadlocked, but it may lead to deadlock.

## Memory management and paging
Memory management controls how processes use main memory. Each process sees a **virtual address space**, while the operating system and hardware map virtual addresses to physical RAM locations. This gives processes isolation and allows programs to use an address space larger than the currently available physical memory.

In **paging**, virtual memory is divided into fixed-size **pages** and physical memory into same-sized **frames**. A page table maps each virtual page to a physical frame. The **page table** may contain status and protection bits, and a **TLB (Translation Lookaside Buffer)** caches recent address translations to speed up memory access.

```
CPU -> TLB hit -> frame
        miss -> page table -> absent? page fault -> disk
```

A **page fault** occurs when a process accesses a page that is not currently in physical memory or violates a mapping/protection rule. If the page is valid but not resident, the OS may load it from secondary storage, update the page table, and restart the instruction. This is much slower than accessing RAM.

- **Paging** can cause internal fragmentation because the last allocated page may not be completely used.
- **Segmentation** divides memory into logical variable-sized units such as code, stack, and data. It can cause external fragmentation.
- **FIFO replacement** removes the page that entered memory first; it can show Belady's anomaly, where adding frames unexpectedly increases page faults.
- **LRU** removes the least recently used page and uses recent past activity as a prediction of future use.
- **Optimal** removes the page whose next use is farthest in the future. It is theoretical because future references are not known in advance.

**Thrashing** occurs when the system spends more time handling page faults and moving pages than executing useful work. It may happen when too many processes compete for too few frames. Reducing the degree of multiprogramming or giving processes more memory can help.

## Operating system basics and system calls
An **operating system (OS)** is system software that manages hardware resources and provides services to applications. It manages CPU scheduling, memory, files, storage, input/output devices, networking, security, and process execution. It also provides an abstraction so applications do not need to control hardware directly.

The OS separates execution into **user mode** and **kernel mode**. User-mode programs have restricted privileges and cannot directly execute sensitive hardware operations. Kernel mode has permission to perform privileged operations such as configuring memory management or device control. This separation improves protection and stability.

A **system call** is the controlled interface through which a user program requests a service from the kernel. Examples include `read`, `write`, `open`, `close`, and process-creation calls. A system call usually causes a controlled transition from user mode to kernel mode; after the service is performed, execution returns to the application.

|Monolithic kernel|Microkernel|
|-|-|
|Services run in kernel space|Most services run in user space|
|Fast calls, larger fault impact|Better isolation, more message passing|
|Linux|MINIX, QNX|

A monolithic kernel places many operating-system services in kernel space, which can make communication efficient but increases the amount of privileged code. A microkernel keeps only essential mechanisms in the kernel and moves more services to user space, improving modularity and fault isolation but potentially adding communication overhead. Real systems may combine ideas from both designs.

## Process creation, IPC and context switching
Operating systems create processes when a program is launched or when an existing process requests a new process. In Unix-like systems, `fork()` creates a child process that initially has a logical copy of the parent's address space, commonly implemented efficiently using copy-on-write. The child can then use `exec()` to replace its process image with another program.

```c
pid_t p = fork();          // returns twice
if (p == 0) { /* child */ }
else if (p > 0) { wait(NULL); /* parent */ }
```

- `fork()` returns zero in the child, the child's process ID in the parent, and a negative value on failure.
- `exec` replaces the current program image. It does not create a new process by itself.
- **Zombie:** A child has finished, but its parent has not yet collected its exit status.
- **Orphan:** A child continues after its parent exits; the system adopts it through its process-reaping mechanism.
- **IPC (Inter-Process Communication):** Pipes, message queues, sockets, signals and shared memory allow processes to exchange information.
- **Context switch:** The OS saves registers and other execution state, often represented in the PCB, and restores another process or thread. It is pure overhead from the application's point of view, although it enables multitasking.

Shared memory is often fast because processes access a common memory region, but they must synchronize access. Message passing can be easier to isolate and reason about, but it may involve copying data and system-call overhead.

**Interview tip:** three consecutive `fork()` calls give 8 processes, assuming all succeed and every process executes every call. The original process is included in the total.

## Classic synchronization problems
Classic synchronization problems are used to understand how locks, semaphores and scheduling affect concurrent programs.

**Producer-consumer** uses a bounded buffer shared by producers and consumers. A producer must wait if the buffer is full, while a consumer must wait if it is empty. A mutex protects modifications to the buffer.

```
empty = N, full = 0, mutex = 1
Producer: wait(empty); wait(mutex); add;    signal(mutex); signal(full)
Consumer: wait(full);  wait(mutex); remove; signal(mutex); signal(empty)
```

The order of operations matters. If a producer acquires the mutex and then waits for an empty slot, it may hold the mutex while the consumer needs it to remove an item. This can create a deadlock. The semaphore representing available space or items should be checked before entering the critical section.

- **Readers-writers:** Multiple readers may access shared data together, but a writer needs exclusive access. Some solutions favour readers and can starve writers; others favour writers or provide fairness.
- **Dining philosophers:** Philosophers need two shared forks to eat. If each picks up one fork and waits for the other, circular wait can occur. Ordering forks or limiting simultaneous attempts can prevent deadlock.
- A **spinlock** busy-waits, repeatedly checking whether a lock is free. It is useful only when the expected wait is extremely short and sleeping would cost more than spinning.

These problems demonstrate the need to consider mutual exclusion, progress, fairness, deadlock and starvation together.

## File systems and disk scheduling
A **file system** organizes data on storage devices. It provides files and directories, maintains metadata, tracks free space, and controls permissions. File metadata can include size, owner, timestamps, permissions and the locations of data blocks.

On Unix-like file systems, an **inode** stores a file's metadata and block locations, not its name; directories map names to inodes. A file name is an entry in a directory that points to the file's inode.

|Link|Points to|Original deleted|
|-|-|-|
|Hard|Same inode|Data still reachable|
|Soft|A path|Link breaks|

A hard link is another directory entry for the same inode and generally cannot cross file-system boundaries. A symbolic (soft) link stores a path to another file; it can cross file systems, but may become dangling if the target is removed or moved.

Common file allocation methods:
- **Contiguous allocation:** File blocks are stored next to one another. It supports fast sequential and direct access but can suffer external fragmentation and make file growth difficult.
- **Linked allocation:** Each block points to the next block. It avoids the need for contiguous free space but random access is slow and pointer corruption is a concern.
- **Indexed allocation:** An index block stores pointers to the file's data blocks. It supports direct access but requires extra space for the index.

Disk scheduling algorithms decide the order in which pending disk requests are served:
- **FCFS:** Handles requests in arrival order; it is fair and simple but may cause large head movement.
- **SSTF:** Selects the request closest to the current head position; it can reduce movement but may starve distant requests.
- **SCAN:** The disk head moves in one direction servicing requests, then reverses, like an elevator.
- **C-SCAN:** Services requests in one direction only, then returns to the beginning, often giving more uniform waiting times.

**Journaling** records intended file-system changes in a log before applying them. After a crash, the file system can use the journal to restore consistency. Journaling helps protect file-system structure, although it does not replace backups.
