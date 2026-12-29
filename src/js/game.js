(() => {
'use strict';
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;

/* ───────────── content ───────────── */
const W = s => s.trim().split(/\s+/);
const CATS = {
  common: { name: 'Common', unlock: 1, blurb: 'Everyday words, from short to long.', words: W(`
    cat sun run key map fog ice owl bay joy sky box car dog fix hot lap net pen tap zip arc ash bee cup dew fan gem hat ink jar kit log mud nut pie rug sea tin urn van web yak
    blue cloud dance eagle flame grain happy ivory jolly knack lemon magic noble ocean pearl quick river storm tiger unity vivid whale amber brave charm drift ember frost glide haste input jewel
    bridge candle dragon forest garden harbor island jungle kitten ladder marble nectar orange pocket quartz rocket silver timber valley window yellow zephyr anchor beacon canyon desert engine falcon golden hammer insect jacket kernel lantern monster network orchard pioneer quantum ribbon shadow thunder uniform velvet whisper
    adventure brilliant challenge discovery everything fortunate guardian highlight imagination keyboard lightning mysterious notebook overcome persistent remember skyscraper telephone wonderful`) },
  fantasy: { name: 'Fantasy', unlock: 1, blurb: 'Monsters, classes and relics.', words: W(`
    imp orc elf ogre lich troll golem harpy wraith ghoul goblin dragon wyvern banshee sprite pixie kobold gnoll hydra phoenix griffin basilisk minotaur centaur vampire werewolf chimera leviathan behemoth gargoyle succubus
    warlock paladin ranger druid cleric rogue sorcerer wizard dungeon sword shield dagger amulet grimoire cauldron rune spell curse relic throne crown dwarf giant siren kraken specter revenant necromancer enchantress alchemist shapeshifter
    dragonlord stormcaller moonblade ironclad fireball frostbite shadowfang`) },
  nature: { name: 'Nature', unlock: 3, blurb: 'Plants, animals and wild places.', words: W(`
    oak elm fern moss vine reed ash fir bog dew sap bud lake pond brook river creek meadow canyon glacier volcano tundra savanna prairie jungle forest thicket orchid lotus daisy tulip willow cedar birch maple aspen cypress sequoia
    sparrow falcon heron otter badger beaver coyote jaguar panther gazelle antelope buffalo dolphin penguin pelican raccoon squirrel mountain waterfall rainforest woodland wetland hillside seashore blossom evergreen dandelion hummingbird thunderstorm`) },
  space: { name: 'Space', unlock: 7, blurb: 'Planets, probes and the dark between.', words: W(`
    sun moon mars star void orbit comet nova quasar pulsar nebula galaxy meteor planet saturn jupiter neptune uranus mercury venus pluto cosmos eclipse gravity photon plasma rocket shuttle station lander probe asteroid supernova wormhole
    blackhole spacewalk satellite telescope starship lightyear solstice equinox aphelion zenith cluster binary corona sunspot launchpad booster payload capsule airlock astronaut cosmonaut spacesuit observatory constellation exoplanet`) },
  code: { name: 'Code', unlock: 9, blurb: 'Keywords and concepts from programming.', words: W(`
    var let int str map set for if else true false null void char bool enum loop break return import export async await yield array string number object struct module package compile debug deploy commit branch merge rebase docker kernel
    socket thread mutex lambda closure iterator callback promise pointer stack queue heap hash tree graph binary compiler algorithm recursion interface function constant boolean variable database endpoint framework middleware repository container refactor semaphore polymorphism`) },
  cipher: { name: 'Cipher', unlock: 13, blurb: 'Digits and symbols. Not for the faint-fingered.', words: W(`
    0xff i+=1 a!=b x==y fn(x) [0,1] {key} #1st 50%off a_b_c e=mc^2 3.14159 no-op foo.bar x->y i<=n $HOME ~/dev @root r00t h4x0r l33t c0d3 b1t5 0b101 1e-9 <div> a/b/c 7*8=56 (a|b) ?id=7 p@ss! sudo! ls-la cd.. =>fn x||y a&&b`) }
};
CATS.kitchen = { name: 'Kitchen', unlock: 5, blurb: 'Ingredients, tools and dishes.', words: W(`
    bread butter cheese honey pepper ginger garlic onion skillet ladle whisk spatula colander cleaver
    ramekin saucepan simmer braise blanch knead zest marinade broth risotto noodle dumpling pancake waffle
    biscuit pretzel croissant baguette sourdough oatmeal pudding custard caramel truffle cinnamon saffron paprika oregano
    basil thyme fennel mustard vinegar tofu hummus pesto curry lemon orange`) };
CATS.ocean = { name: 'Ocean', unlock: 8, blurb: 'Sea life, ships and the deep.', words: W(`
    reef coral tide kelp squid shark manta urchin barnacle clam oyster lobster shrimp seahorse
    jellyfish octopus narwhal walrus orca trawler schooner galleon frigate keel rudder mast helm stern
    deck starboard compass lighthouse buoy trench abyss lagoon atoll shoal brine plankton mariner castaway
    voyage anchor harbor whale storm pearl island`) };
CATS.myth = { name: 'Myth', unlock: 11, blurb: 'Gods, heroes and monsters from old stories.', words: W(`
    zeus hera athena apollo poseidon hades ares thor odin loki freya anubis osiris titan
    cyclops medusa pegasus sphinx cerberus nymph satyr oracle olympus valhalla asgard ragnarok labyrinth ambrosia
    elysium styx odyssey trident thunderbolt gorgon fenrir yggdrasil mjolnir bifrost valkyrie pantheon demigod immortal
    prophecy hubris nemesis pandora icarus achilles odysseus perseus hercules theseus orpheus siren kraken minotaur
    hydra centaur phoenix chimera nectar griffin harpy`) };
CATS.science = { name: 'Science', unlock: 12, blurb: 'Atoms, cells, forces and lab words.', words: W(`
    atom ion electron proton neutron molecule element isotope enzyme protein cell gene genome neuron
    organism bacteria virus fossil mineral magma velocity momentum friction inertia vector entropy catalyst reaction
    acid alkali solvent polymer hypothesis theory experiment microscope laboratory spectrum wavelength frequency voltage magnet
    circuit resistor battery hydrogen oxygen carbon helium sodium calcium nitrogen osmosis photosynthesis evolution mutation
    ecosystem equilibrium quartz plasma gravity photon`) };
const STUDY_RAW = String.raw`#cisco|Cisco IOS|Router and switch commands, from basics to full configs.
enable::Moves from user EXEC mode to privileged EXEC mode.::User EXEC mode::R1> enable
configure terminal::Enters global configuration mode so you can change the device.::Privileged EXEC mode::R1# configure terminal
hostname R1::Sets the device name shown in the prompt.::Global config mode::Switch(config)# hostname R1
exit::Steps back one mode level, or ends the session at the top.::Any mode::R1(config-if)# exit
end::Jumps straight back to privileged EXEC mode from any config mode.::Any config mode::R1(config-if)# end
show version::Shows IOS version, uptime, memory and the configuration register.::Privileged EXEC mode::R1# show version
show running-config::Displays the active configuration held in RAM.::Privileged EXEC mode::R1# show running-config
show startup-config::Displays the saved configuration stored in NVRAM.::Privileged EXEC mode::R1# show startup-config
copy running-config startup-config::Saves the active configuration so it survives a reboot.::Privileged EXEC mode::R1# copy running-config startup-config
write memory::Older shortcut that saves the running config to NVRAM.::Privileged EXEC mode::R1# write memory
reload::Restarts the device. Unsaved changes are lost.::Privileged EXEC mode::R1# reload
erase startup-config::Deletes the saved configuration, giving a blank device after reload.::Privileged EXEC mode::R1# erase startup-config
show ip interface brief::One-line summary of every interface: IP address, status and protocol.::Privileged EXEC mode::R1# show ip interface brief
show interfaces::Detailed counters, errors and settings for each interface.::Privileged EXEC mode::R1# show interfaces gigabitethernet 0/0
show interfaces status::Lists switch ports with VLAN, duplex, speed and connected state.::Switch privileged EXEC::SW1# show interfaces status
show ip route::Prints the routing table, showing how the router forwards packets.::Privileged EXEC mode::R1# show ip route
show vlan brief::Lists VLANs and which ports belong to each.::Switch privileged EXEC::SW1# show vlan brief
show mac address-table::Shows which MAC address was learned on which switch port.::Switch privileged EXEC::SW1# show mac address-table
show cdp neighbors::Lists directly connected Cisco devices discovered by CDP.::Privileged EXEC mode::R1# show cdp neighbors
show lldp neighbors::Lists directly connected devices found with the vendor-neutral LLDP.::Privileged EXEC mode::SW1# show lldp neighbors
show ip arp::Shows the IP to MAC address mappings the device has learned.::Privileged EXEC mode::R1# show ip arp
show clock::Prints the device's current date and time.::Privileged EXEC mode::R1# show clock
terminal length 0::Stops the output from pausing after each screenful.::Privileged EXEC mode::R1# terminal length 0
ping 192.168.1.1::Sends ICMP echo requests to test whether a host is reachable.::Privileged EXEC mode::R1# ping 192.168.1.1
traceroute 10.0.0.1::Shows each router hop on the path to a destination.::Privileged EXEC mode::R1# traceroute 10.0.0.1
interface gigabitethernet 0/0::Enters configuration for one interface.::Global config mode::R1(config)# interface gigabitethernet 0/0
interface range fastethernet 0/1 - 24::Configures many ports at once with the same settings.::Global config mode::SW1(config)# interface range fastethernet 0/1 - 24
ip address 192.168.1.1 255.255.255.0::Gives an interface an IPv4 address and subnet mask.::Interface config mode::R1(config-if)# ip address 192.168.1.1 255.255.255.0
ip address dhcp::Makes the interface get its IP address from a DHCP server.::Interface config mode::R1(config-if)# ip address dhcp
no shutdown::Turns an interface on. Router interfaces start shut down.::Interface config mode::R1(config-if)# no shutdown
shutdown::Turns an interface administratively off.::Interface config mode::SW1(config-if)# shutdown
description Link to SW1::Adds a label to an interface to document what it connects to.::Interface config mode::R1(config-if)# description Link to SW1
duplex full::Forces full-duplex operation on a port.::Interface config mode::SW1(config-if)# duplex full
speed 100::Forces the port speed to 100 Mb/s.::Interface config mode::SW1(config-if)# speed 100
clock rate 64000::Sets the clocking speed on the DCE end of a serial link.::Serial interface config::R1(config-if)# clock rate 64000
encapsulation dot1q 10::Tags subinterface traffic with VLAN 10 for router-on-a-stick.::Subinterface config::R1(config-subif)# encapsulation dot1q 10
interface gigabitethernet 0/0.10::Creates a subinterface, one per VLAN, on a single router port.::Global config mode::R1(config)# interface gigabitethernet 0/0.10
enable secret cisco123::Sets an encrypted password for privileged EXEC mode.::Global config mode::R1(config)# enable secret cisco123
service password-encryption::Scrambles plain-text passwords in the configuration.::Global config mode::R1(config)# service password-encryption
line console 0::Enters configuration for the physical console port.::Global config mode::R1(config)# line console 0
line vty 0 15::Enters configuration for the 16 remote login lines.::Global config mode::R1(config)# line vty 0 15
password cisco::Sets the password required on a line.::Line config mode::R1(config-line)# password cisco
login::Makes a line ask for its password before access.::Line config mode::R1(config-line)# login
login local::Makes a line check the local username database instead.::Line config mode::R1(config-line)# login local
username admin secret cisco123::Creates a local user account with an encrypted password.::Global config mode::R1(config)# username admin secret cisco123
transport input ssh::Allows only SSH, not Telnet, on the remote lines.::Line config mode::R1(config-line)# transport input ssh
ip domain-name lab.local::Sets the domain name, needed before generating SSH keys.::Global config mode::R1(config)# ip domain-name lab.local
crypto key generate rsa::Creates the RSA key pair that SSH uses.::Global config mode::R1(config)# crypto key generate rsa
banner motd #Authorized only#::Shows a legal warning message to anyone who connects.::Global config mode::R1(config)# banner motd #Authorized only#
exec-timeout 5 0::Logs out an idle session after 5 minutes.::Line config mode::R1(config-line)# exec-timeout 5 0
logging synchronous::Stops log messages from cutting into what you are typing.::Line config mode::R1(config-line)# logging synchronous
vlan 10::Creates VLAN 10 and enters its configuration.::Switch global config::SW1(config)# vlan 10
name SALES::Gives a VLAN a readable name.::VLAN config mode::SW1(config-vlan)# name SALES
switchport mode access::Makes a port carry traffic for a single VLAN, for end devices.::Switch interface config::SW1(config-if)# switchport mode access
switchport access vlan 10::Puts an access port into VLAN 10.::Switch interface config::SW1(config-if)# switchport access vlan 10
switchport mode trunk::Makes a port carry many VLANs between switches.::Switch interface config::SW1(config-if)# switchport mode trunk
switchport trunk allowed vlan 10,20,30::Limits which VLANs may cross a trunk.::Switch interface config::SW1(config-if)# switchport trunk allowed vlan 10,20,30
switchport trunk native vlan 99::Sets the VLAN for untagged frames on a trunk.::Switch interface config::SW1(config-if)# switchport trunk native vlan 99
interface vlan 1::Enters the virtual interface used to manage the switch over IP.::Switch global config::SW1(config)# interface vlan 1
ip default-gateway 192.168.1.254::Tells a switch where to send management traffic leaving its subnet.::Switch global config::SW1(config)# ip default-gateway 192.168.1.254
spanning-tree mode rapid-pvst::Selects fast Rapid PVST+ to prevent switching loops.::Switch global config::SW1(config)# spanning-tree mode rapid-pvst
spanning-tree portfast::Lets an edge port skip the STP delay and forward at once.::Switch interface config::SW1(config-if)# spanning-tree portfast
spanning-tree bpduguard enable::Shuts a port down if it receives an STP BPDU.::Switch interface config::SW1(config-if)# spanning-tree bpduguard enable
switchport port-security::Turns on port security to limit which devices may use a port.::Switch interface config::SW1(config-if)# switchport port-security
switchport port-security maximum 2::Allows at most two MAC addresses on the port.::Switch interface config::SW1(config-if)# switchport port-security maximum 2
switchport port-security mac-address sticky::Learns MAC addresses and saves them in the config.::Switch interface config::SW1(config-if)# switchport port-security mac-address sticky
switchport port-security violation shutdown::Shuts the port down if an unknown device connects.::Switch interface config::SW1(config-if)# switchport port-security violation shutdown
channel-group 1 mode active::Bundles ports into an EtherChannel using LACP.::Switch interface config::SW1(config-if)# channel-group 1 mode active
show etherchannel summary::Shows the state of each EtherChannel bundle.::Switch privileged EXEC::SW1# show etherchannel summary
show spanning-tree::Shows the STP root bridge and each port's role and state.::Switch privileged EXEC::SW1# show spanning-tree
show interfaces trunk::Lists trunk ports with their allowed and native VLANs.::Switch privileged EXEC::SW1# show interfaces trunk
ip route 0.0.0.0 0.0.0.0 192.168.1.254::Adds a default route for traffic with no better match.::Router global config::R1(config)# ip route 0.0.0.0 0.0.0.0 192.168.1.254
ip route 10.0.0.0 255.255.255.0 172.16.0.2::Adds a static route to a remote network via a next hop.::Router global config::R1(config)# ip route 10.0.0.0 255.255.255.0 172.16.0.2
router ospf 1::Starts OSPF routing process number 1.::Router global config::R1(config)# router ospf 1
network 192.168.1.0 0.0.0.255 area 0::Advertises a network into OSPF using a wildcard mask.::Router OSPF config::R1(config-router)# network 192.168.1.0 0.0.0.255 area 0
router-id 1.1.1.1::Sets a fixed OSPF router ID instead of an automatic one.::Router OSPF config::R1(config-router)# router-id 1.1.1.1
passive-interface gigabitethernet 0/0::Stops routing updates on an interface while still advertising its network.::Router protocol config::R1(config-router)# passive-interface gigabitethernet 0/0
router rip::Starts the RIP routing protocol.::Router global config::R1(config)# router rip
version 2::Selects RIP version 2, which supports subnet masks.::Router RIP config::R1(config-router)# version 2
no auto-summary::Stops automatic summarizing at classful boundaries.::Router protocol config::R1(config-router)# no auto-summary
router eigrp 100::Starts EIGRP in autonomous system 100.::Router global config::R1(config)# router eigrp 100
show ip ospf neighbor::Lists OSPF neighbors and their adjacency state.::Privileged EXEC mode::R1# show ip ospf neighbor
show ip protocols::Shows which routing protocols are running and their settings.::Privileged EXEC mode::R1# show ip protocols
ip helper-address 10.0.0.5::Forwards DHCP broadcasts to a DHCP server on another network.::Interface config mode::R1(config-if)# ip helper-address 10.0.0.5
ip dhcp pool LAN::Creates a DHCP address pool called LAN.::Router global config::R1(config)# ip dhcp pool LAN
network 192.168.1.0 255.255.255.0::Sets the range of addresses the DHCP pool hands out.::DHCP pool config::R1(dhcp-config)# network 192.168.1.0 255.255.255.0
default-router 192.168.1.1::Gives clients their default gateway in a DHCP pool.::DHCP pool config::R1(dhcp-config)# default-router 192.168.1.1
dns-server 8.8.8.8::Gives clients a DNS server address in a DHCP pool.::DHCP pool config::R1(dhcp-config)# dns-server 8.8.8.8
ip dhcp excluded-address 192.168.1.1 192.168.1.10::Keeps a range of addresses out of the DHCP pool.::Router global config::R1(config)# ip dhcp excluded-address 192.168.1.1 192.168.1.10
ip nat inside::Marks an interface as facing the private network for NAT.::Interface config mode::R1(config-if)# ip nat inside
ip nat outside::Marks an interface as facing the public network for NAT.::Interface config mode::R1(config-if)# ip nat outside
ip nat inside source list 1 interface gigabitethernet 0/1 overload::Configures PAT so many private hosts share one public address.::Router global config::R1(config)# ip nat inside source list 1 interface gigabitethernet 0/1 overload
show ip nat translations::Lists the active NAT address translations.::Privileged EXEC mode::R1# show ip nat translations
access-list 10 permit 192.168.1.0 0.0.0.255::Creates a standard ACL line that allows traffic from one network.::Router global config::R1(config)# access-list 10 permit 192.168.1.0 0.0.0.255
access-list 100 deny tcp any any eq 23::Blocks Telnet traffic with an extended ACL.::Router global config::R1(config)# access-list 100 deny tcp any any eq 23
ip access-list extended BLOCK-WEB::Creates a named extended ACL and enters its configuration.::Router global config::R1(config)# ip access-list extended BLOCK-WEB
permit ip any any::Allows everything not already denied, ending an ACL.::Named ACL config::R1(config-ext-nacl)# permit ip any any
ip access-group 100 in::Applies an ACL to an interface for incoming traffic.::Interface config mode::R1(config-if)# ip access-group 100 in
show access-lists::Lists all ACLs with hit counts per line.::Privileged EXEC mode::R1# show access-lists
ntp server 10.0.0.1::Syncs the device clock with an NTP time server.::Global config mode::R1(config)# ntp server 10.0.0.1
ip dhcp snooping::Turns on DHCP snooping for the whole switch so it can block fake DHCP servers.::Switch global config::SW1(config)# ip dhcp snooping
ip dhcp snooping vlan 10::Enables DHCP snooping on one VLAN.::Switch global config::SW1(config)# ip dhcp snooping vlan 10
ip dhcp snooping trust::Marks a port as trusted, so DHCP server replies may come in through it (uplinks and real servers).::Interface config mode::SW1(config-if)# ip dhcp snooping trust
ip dhcp snooping limit rate 15::Limits DHCP packets per second on an untrusted port to stop starvation floods.::Interface config mode::SW1(config-if)# ip dhcp snooping limit rate 15
ip dhcp snooping verify mac-address::Checks that the DHCP source MAC matches the client hardware address inside the packet.::Switch global config::SW1(config)# ip dhcp snooping verify mac-address
ip dhcp snooping database flash:snoop.db::Saves the binding table to flash so it survives a reload.::Switch global config::SW1(config)# ip dhcp snooping database flash:snoop.db
show ip dhcp snooping::Shows the snooping settings, trusted ports and VLANs.::Privileged EXEC mode::SW1# show ip dhcp snooping
show ip dhcp snooping binding::Lists the learned MAC, IP, VLAN and port bindings.::Privileged EXEC mode::SW1# show ip dhcp snooping binding
show ip dhcp binding::Lists the addresses a router has leased and the MAC of each client.::Privileged EXEC mode::R1# show ip dhcp binding
show ip dhcp pool::Shows the pool range, size and how many leases are in use.::Privileged EXEC mode::R1# show ip dhcp pool
show ip dhcp conflict::Lists addresses the router found already in use by someone else.::Privileged EXEC mode::R1# show ip dhcp conflict
clear ip dhcp binding *::Deletes all leases so clients must ask again.::Privileged EXEC mode::R1# clear ip dhcp binding *
lease 7::Sets the lease time of a DHCP pool to 7 days.::DHCP pool config::R1(dhcp-config)# lease 7
domain-name lab.local::Gives clients a domain name from a DHCP pool.::DHCP pool config::R1(dhcp-config)# domain-name lab.local
service dhcp::Turns the DHCP server service on (it is on by default).::Router global config::R1(config)# service dhcp
ip arp inspection vlan 10::Turns on dynamic ARP inspection to drop forged ARP replies in a VLAN.::Switch global config::SW1(config)# ip arp inspection vlan 10
ip arp inspection trust::Marks a port as trusted for ARP inspection (uplinks).::Interface config mode::SW1(config-if)# ip arp inspection trust
show ip arp inspection::Shows ARP inspection status and drop counters.::Privileged EXEC mode::SW1# show ip arp inspection
ip verify source::Turns on IP source guard, so a port can only send from its bound address.::Interface config mode::SW1(config-if)# ip verify source
storm-control broadcast level 20::Drops broadcasts above 20 percent of the port speed.::Interface config mode::SW1(config-if)# storm-control broadcast level 20
spanning-tree guard root::Stops a port from ever becoming the path to the root bridge.::Interface config mode::SW1(config-if)# spanning-tree guard root
switchport nonegotiate::Stops a port from sending DTP frames, so a trunk cannot be negotiated.::Interface config mode::SW1(config-if)# switchport nonegotiate
switchport port-security mac-address 0000.1111.2222::Allows one fixed MAC address on the port.::Interface config mode::SW1(config-if)# switchport port-security mac-address 0000.1111.2222
switchport port-security violation restrict::Drops bad frames and logs them but keeps the port up.::Interface config mode::SW1(config-if)# switchport port-security violation restrict
switchport port-security violation protect::Silently drops frames from unknown MACs, with no log.::Interface config mode::SW1(config-if)# switchport port-security violation protect
switchport port-security aging time 10::Forgets learned secure MACs after 10 minutes.::Interface config mode::SW1(config-if)# switchport port-security aging time 10
show port-security::Summarises port security on every secured port.::Privileged EXEC mode::SW1# show port-security
show port-security interface fastethernet 0/1::Shows the limit, violation mode and violation count of one port.::Privileged EXEC mode::SW1# show port-security interface fastethernet 0/1
show port-security address::Lists the secure MAC addresses and their ports.::Privileged EXEC mode::SW1# show port-security address
show interfaces status err-disabled::Lists ports that were shut down by a violation.::Privileged EXEC mode::SW1# show interfaces status err-disabled
errdisable recovery cause psecure-violation::Lets a port recover on its own after a port security violation.::Switch global config::SW1(config)# errdisable recovery cause psecure-violation
errdisable recovery interval 300::Sets how many seconds a port waits before it recovers.::Switch global config::SW1(config)# errdisable recovery interval 300
interface port-channel 1::Enters the logical interface of an EtherChannel bundle.::Switch global config::SW1(config)# interface port-channel 1
channel-group 1 mode passive::Joins a port to a bundle and waits for the other side to start LACP.::Interface config mode::SW1(config-if)# channel-group 1 mode passive
channel-group 2 mode on::Forces a bundle with no negotiation protocol.::Interface config mode::SW1(config-if)# channel-group 2 mode on
port-channel load-balance src-dst-ip::Chooses how traffic is spread over the bundle links.::Switch global config::SW1(config)# port-channel load-balance src-dst-ip
standby 1 ip 192.168.1.254::Sets the shared virtual gateway address of an HSRP group.::Interface config mode::R1(config-if)# standby 1 ip 192.168.1.254
standby 1 priority 110::Raises this router's HSRP priority so it wins the active role.::Interface config mode::R1(config-if)# standby 1 priority 110
standby 1 preempt::Lets a higher priority router take back the active role.::Interface config mode::R1(config-if)# standby 1 preempt
standby version 2::Uses HSRP version 2, which supports more groups and IPv6.::Interface config mode::R1(config-if)# standby version 2
standby 1 authentication md5 key-string cisco::Protects HSRP messages with a shared key.::Interface config mode::R1(config-if)# standby 1 authentication md5 key-string cisco
show standby brief::Shows each HSRP group, its state and the active router.::Privileged EXEC mode::R1# show standby brief
ipv6 unicast-routing::Lets the router forward IPv6 packets.::Router global config::R1(config)# ipv6 unicast-routing
ipv6 enable::Turns on IPv6 on an interface with an automatic link-local address.::Interface config mode::R1(config-if)# ipv6 enable
ipv6 address autoconfig::Builds a global IPv6 address from router advertisements.::Interface config mode::SW1(config-if)# ipv6 address autoconfig
show ipv6 interface brief::Shows the IPv6 addresses and status of every interface.::Privileged EXEC mode::R1# show ipv6 interface brief
show ipv6 route::Shows the IPv6 routing table.::Privileged EXEC mode::R1# show ipv6 route
show ipv6 neighbors::Lists IPv6 neighbours, like the ARP table for IPv6.::Privileged EXEC mode::R1# show ipv6 neighbors
vtp mode transparent::Stops a switch from syncing VLANs while it still passes VTP messages on.::Switch global config::SW1(config)# vtp mode transparent
show vtp status::Shows the VTP mode, domain and revision number.::Privileged EXEC mode::SW1# show vtp status
ip ssh version 2::Allows only SSH version 2.::Router global config::R1(config)# ip ssh version 2
show ip ssh::Shows the SSH version and whether SSH is on.::Privileged EXEC mode::R1# show ip ssh
logging host 10.0.0.9::Sends log messages to a syslog server.::Global config mode::R1(config)# logging host 10.0.0.9
show logging::Shows the log buffer and the logging settings.::Privileged EXEC mode::R1# show logging
service timestamps log datetime msec::Adds the date and time to every log message.::Global config mode::R1(config)# service timestamps log datetime msec
snmp-server community public ro::Allows read-only SNMP polling with that community string.::Global config mode::R1(config)# snmp-server community public ro
cdp run::Turns Cisco Discovery Protocol on for the whole device.::Global config mode::SW1(config)# cdp run
lldp run::Turns on LLDP, the vendor-neutral neighbour discovery.::Global config mode::SW1(config)# lldp run
interface loopback 0::Creates a virtual interface that is always up.::Global config mode::R1(config)# interface loopback 0
show ip eigrp neighbors::Lists the EIGRP neighbours of the router.::Privileged EXEC mode::R1# show ip eigrp neighbors
do show running-config::Runs an EXEC command from inside a config mode.::Any config mode::R1(config)# do show running-config
#linux|Linux|Everyday terminal commands.
ls::Lists the files and folders in a directory.::Any directory::$ ls
ls -la::Lists all files, including hidden ones, with permissions and sizes.::Any directory::$ ls -la
pwd::Prints the full path of the folder you are in.::Any directory::$ pwd
cd /var/log::Changes the current directory to the given path.::Any directory::$ cd /var/log
cd ..::Moves up one directory level.::Any directory::$ cd ..
mkdir -p projects/app::Makes a folder, creating missing parent folders too.::Any directory::$ mkdir -p projects/app
touch notes.txt::Creates an empty file, or updates its timestamp.::Any directory::$ touch notes.txt
cp -r src backup::Copies a folder and everything inside it.::Any directory::$ cp -r src backup
mv old.txt new.txt::Moves or renames a file.::Any directory::$ mv old.txt new.txt
rm -rf temp::Deletes a folder and its contents without asking. Use with care.::Any directory::$ rm -rf temp
cat /etc/passwd::Prints a file's contents to the screen.::Reading config or text files::$ cat /etc/passwd
less /var/log/syslog::Opens a file one page at a time; press q to quit.::Reading long files::$ less /var/log/syslog
head -n 5 data.csv::Shows the first five lines of a file.::Previewing files::$ head -n 5 data.csv
tail -f /var/log/syslog::Follows the end of a file as new lines are added.::Watching logs live::$ tail -f /var/log/syslog
grep -i error app.log::Searches a file for a word, ignoring upper and lower case.::Searching text::$ grep -i error app.log
grep -rn TODO .::Searches every file under a folder and prints line numbers.::Searching code::$ grep -rn TODO .
find . -name '*.log'::Finds files by name starting from a folder.::Searching for files::$ find . -name '*.log'
chmod 755 script.sh::Sets read, write and execute permissions using numbers.::Setting permissions::$ chmod 755 script.sh
chmod +x run.sh::Makes a file executable.::Running scripts::$ chmod +x run.sh
chown user:group file.txt::Changes the owner and group of a file.::Fixing ownership::$ sudo chown user:group file.txt
sudo apt update::Refreshes the list of available packages on Debian and Ubuntu.::Package management::$ sudo apt update
sudo apt install nginx::Installs a package.::Package management::$ sudo apt install nginx
ps aux::Lists every running process with its owner and CPU use.::Process checks::$ ps aux
top::Shows a live view of processes and system load.::Monitoring::$ top
kill -9 1234::Forces a process to stop by its ID.::Stopping stuck programs::$ kill -9 1234
df -h::Shows free and used disk space in readable sizes.::Disk checks::$ df -h
du -sh *::Shows how much space each item in a folder takes.::Disk checks::$ du -sh *
free -m::Shows memory use in megabytes.::Monitoring::$ free -m
uname -a::Prints the kernel version and system details.::System info::$ uname -a
whoami::Prints the name of the user you are logged in as.::Any shell::$ whoami
man ls::Opens the manual page for a command.::Learning a command::$ man ls
echo hello > out.txt::Writes text into a file, replacing what was there.::Redirecting output::$ echo hello > out.txt
cat a.txt | sort | uniq -c::Chains commands: sort lines, then count duplicates.::Piping output::$ cat a.txt | sort | uniq -c
wc -l notes.txt::Counts the lines in a file.::Quick counts::$ wc -l notes.txt
tar -czvf backup.tar.gz dir::Packs a folder into a compressed archive.::Backups::$ tar -czvf backup.tar.gz dir
tar -xzvf backup.tar.gz::Unpacks a compressed archive.::Restoring backups::$ tar -xzvf backup.tar.gz
ssh user@192.168.1.10::Logs in to another computer securely over the network.::Remote access::$ ssh user@192.168.1.10
scp file.txt user@host:/tmp::Copies a file to another computer over SSH.::Moving files between hosts::$ scp file.txt user@host:/tmp
ping -c 4 8.8.8.8::Sends four echo requests to test connectivity.::Network checks::$ ping -c 4 8.8.8.8
ip addr show::Shows the IP addresses on every network interface.::Network checks::$ ip addr show
ss -tuln::Lists listening TCP and UDP ports.::Network checks::$ ss -tuln
systemctl status ssh::Shows whether a service is running.::Managing services::$ systemctl status ssh
sudo systemctl restart nginx::Stops and starts a service again.::Applying config changes::$ sudo systemctl restart nginx
journalctl -u ssh::Reads the system log for one service.::Troubleshooting::$ journalctl -u ssh
crontab -e::Edits your scheduled jobs.::Automation::$ crontab -e
sudo useradd -m alice::Creates a user and a home folder.::User management::$ sudo useradd -m alice
sudo passwd alice::Sets or changes a user's password.::User management::$ sudo passwd alice
sudo usermod -aG sudo alice::Adds a user to the sudo group without removing other groups.::User management::$ sudo usermod -aG sudo alice
curl -I example.com::Fetches only the HTTP headers of a page.::Testing web servers::$ curl -I example.com
wget https://example.com/file.zip::Downloads a file from the web.::Downloading::$ wget https://example.com/file.zip
history::Lists the commands you typed before.::Any shell::$ history
alias ll='ls -la'::Makes a short name for a longer command.::Shell setup::$ alias ll='ls -la'
export PATH=$PATH:/opt/bin::Adds a folder to the list where programs are searched.::Shell setup::$ export PATH=$PATH:/opt/bin
sed 's/old/new/g' file.txt::Replaces text in a stream or file.::Editing text::$ sed 's/old/new/g' file.txt
awk '{print $1}' file.txt::Prints the first column of each line.::Processing columns::$ awk '{print $1}' file.txt
ln -s /var/www site::Creates a shortcut, called a symbolic link, to a file or folder.::Linking::$ ln -s /var/www site
hostname -I::Prints the machine's IP addresses.::Network checks::$ hostname -I
date::Prints the current date and time.::Any shell::$ date
clear::Wipes the terminal screen so you start with a clean view.::Any shell::$ clear
mkdir docs::Makes a new folder.::Any directory::$ mkdir docs
rm old.txt::Deletes a file. There is no recycle bin.::Any directory::$ rm old.txt
cp a.txt b.txt::Copies a file under a new name.::Any directory::$ cp a.txt b.txt
echo hello::Prints text to the screen.::Any shell::$ echo hello
cd::Goes back to your home folder.::Any directory::$ cd
id::Shows your user id, group id and groups.::Any shell::$ id
groups alice::Lists the groups a user belongs to.::Any shell::$ groups alice
chgrp developers project::Changes the group that owns a file or folder.::Needs ownership or sudo::$ chgrp developers project
umask 022::Sets which permissions are removed from newly created files.::Shell session::$ umask 022
ls -lh::Lists files with sizes in KB, MB and GB.::Any directory::$ ls -lh
which python3::Shows the full path of a program.::Any shell::$ which python3
cut -d: -f1 /etc/passwd::Prints one column of each line, here the user names.::Text processing::$ cut -d: -f1 /etc/passwd
tr a-z A-Z::Replaces characters, here lowercase with uppercase.::Used in pipes::$ echo hello | tr a-z A-Z
tee out.txt::Copies input to the screen and into a file at once.::Used in pipes::$ ls | tee out.txt
xargs rm::Turns piped lines into arguments of another command.::Used in pipes::$ find . -name '*.tmp' | xargs rm
sudo apt remove nginx::Uninstalls a package.::Debian and Ubuntu::$ sudo apt remove nginx
sudo apt upgrade::Installs the newest versions of the installed packages.::Debian and Ubuntu::$ sudo apt upgrade
dpkg -l::Lists every installed package.::Debian and Ubuntu::$ dpkg -l
sudo dpkg -i app.deb::Installs a downloaded .deb package file.::Debian and Ubuntu::$ sudo dpkg -i app.deb
gzip -k big.log::Compresses a file and keeps the original.::Archives::$ gzip -k big.log
gunzip big.log.gz::Decompresses a .gz file.::Archives::$ gunzip big.log.gz
zip -r site.zip site::Packs a folder into a zip file.::Archives::$ zip -r site.zip site
unzip site.zip::Extracts a zip file.::Archives::$ unzip site.zip
uptime::Shows how long the system has been running and its load.::System info::$ uptime
lsblk::Lists disks and partitions as a tree.::Disks::$ lsblk
sudo mount /dev/sdb1 /mnt::Attaches a partition to a folder so you can use it.::Disks::$ sudo mount /dev/sdb1 /mnt
sudo umount /mnt::Safely detaches a mounted disk.::Disks::$ sudo umount /mnt
pkill nginx::Stops processes by name instead of by number.::Process control::$ pkill nginx
nohup ./job.sh &::Runs a command in the background so it survives logout.::Process control::$ nohup ./job.sh &
jobs::Lists the background jobs of this shell.::Process control::$ jobs
lsof -i :80::Shows which process is using port 80.::Networking::$ lsof -i :80
sudo ufw allow 22::Opens port 22 in the Ubuntu firewall.::Networking::$ sudo ufw allow 22
ip route::Shows the routing table.::Networking::$ ip route
dmesg | tail::Shows the latest kernel messages.::Troubleshooting::$ dmesg | tail
#sql|SQL|Create, fill and query databases. Typed in lowercase; SQL does not care.
create database school;::Creates a new, empty database.::Run once, to start a project::create database school;
use school;::Chooses which database the next statements run against.::MySQL, after creating a database::use school;
create table users (id int, name text);::Creates a table with named columns and data types.::Designing a database::create table users (id int, name text);
create table pets (id int primary key, owner int);::Creates a table and marks id as its unique key.::Designing a database::create table pets (id int primary key, owner int);
insert into users values (1, 'Ann');::Adds one row, giving a value for every column in order.::Adding data::insert into users values (1, 'Ann');
insert into users (id, name) values (2, 'Bob');::Adds a row, naming the columns that get values.::Adding data::insert into users (id, name) values (2, 'Bob');
select * from users;::Returns every column of every row in a table.::Looking at data::select * from users;
select name from users where id = 1;::Returns one column for rows that match a condition.::Searching data::select name from users where id = 1;
select distinct city from users;::Returns each different value only once.::Removing duplicates::select distinct city from users;
select count(*) from users;::Counts the rows in a table.::Reports::select count(*) from users;
select avg(age) from students;::Calculates the average of a numeric column.::Reports::select avg(age) from students;
select max(price) from items;::Finds the highest value in a column.::Reports::select max(price) from items;
update users set name = 'Eve' where id = 2;::Changes values in rows that match. Without where, it changes every row.::Editing data::update users set name = 'Eve' where id = 2;
delete from users where id = 2;::Removes the rows that match. Without where, it removes them all.::Cleaning data::delete from users where id = 2;
drop table users;::Deletes a table and all of its data.::Removing a table::drop table users;
truncate table users;::Empties a table quickly but keeps its structure.::Resetting test data::truncate table users;
alter table users add email text;::Adds a new column to an existing table.::Changing a design::alter table users add email text;
select * from users order by name desc;::Sorts results, here from Z to A.::Sorting results::select * from users order by name desc;
select * from users limit 5;::Returns only the first five rows.::Previewing data::select * from users limit 5;
select city, count(*) from users group by city;::Groups rows and counts each group.::Summaries::select city, count(*) from users group by city;
select city from users group by city having count(*) > 1;::Filters groups after counting, unlike where.::Summaries::select city from users group by city having count(*) > 1;
select * from users where name like 'A%';::Matches text patterns; % stands for any characters.::Searching text::select * from users where name like 'A%';
select * from items where price between 5 and 10;::Matches values in an inclusive range.::Searching numbers::select * from items where price between 5 and 10;
select * from users where id in (1, 2, 3);::Matches any value in a list.::Searching data::select * from users where id in (1, 2, 3);
select * from users where email is null;::Finds rows where a value is missing.::Finding gaps::select * from users where email is null;
select name as student from users;::Gives a column a temporary name in the result.::Readable output::select name as student from users;
select * from users inner join pets on users.id = pets.owner;::Combines rows from two tables where the keys match.::Joining tables::select * from users inner join pets on users.id = pets.owner;
select * from users left join pets on users.id = pets.owner;::Keeps every row from the left table, even with no match.::Joining tables::select * from users left join pets on users.id = pets.owner;
create table pets (id int, owner int references users(id));::Makes owner a foreign key pointing at the users table.::Linking tables::create table pets (id int, owner int references users(id));
create index idx_name on users (name);::Builds an index to make searches on name faster.::Speeding up queries::create index idx_name on users (name);
create view adults as select * from users where age >= 18;::Saves a query as a virtual table you can select from.::Reusing queries::create view adults as select * from users where age >= 18;
grant select on users to bob;::Lets a user read one table.::Managing access::grant select on users to bob;
begin transaction;::Starts a group of changes that succeed or fail together.::Safe updates::begin transaction;
commit;::Makes the changes of a transaction permanent.::Ending a transaction::commit;
rollback;::Cancels all changes since the transaction began.::Undoing mistakes::rollback;
select name from a union select name from b;::Joins the results of two queries into one list.::Combining lists::select name from a union select name from b;
select name from users;::Returns one column for every row in a table.::Looking at data::select name from users;
select min(price) from items;::Returns the smallest value in a column.::Aggregate functions::select min(price) from items;
select sum(price) from items;::Adds up all the values in a column.::Aggregate functions::select sum(price) from items;
select round(avg(age), 1) from students;::Rounds an average to one decimal place.::Functions::select round(avg(age), 1) from students;
select upper(name) from users;::Returns the text in capital letters.::Text functions::select upper(name) from users;
select lower(name) from users;::Returns the text in small letters.::Text functions::select lower(name) from users;
select length(name) from users;::Returns how many characters a text has.::Text functions::select length(name) from users;
select concat(first, last) from users;::Joins two text values into one.::Text functions::select concat(first, last) from users;
select now();::Returns the current date and time.::Date functions::select now();
select case when age >= 18 then 'adult' else 'minor' end from users;::Picks a value by condition, like an if statement.::Functions::select case when age >= 18 then 'adult' else 'minor' end from users;
select * from users limit 5 offset 10;::Skips 10 rows and returns the next 5, used for paging.::Reading data::select * from users limit 5 offset 10;
select * from users where name = 'Ann' and age > 20;::Combines two conditions: both must be true.::Filtering::select * from users where name = 'Ann' and age > 20;
select * from users where city = 'Rome' or city = 'Oslo';::Combines two conditions: either may be true.::Filtering::select * from users where city = 'Rome' or city = 'Oslo';
select * from users right join pets on users.id = pets.owner;::Keeps every pet, even pets that have no owner.::Joining tables::select * from users right join pets on users.id = pets.owner;
select * from users cross join pets;::Pairs every user with every pet.::Joining tables::select * from users cross join pets;
select name from users where id in (select owner from pets);::Uses a query inside another query as a filter.::Subqueries::select name from users where id in (select owner from pets);
create table users (id int primary key auto_increment, name text not null);::Numbers new rows by itself and forbids empty names.::Constraints::create table users (id int primary key auto_increment, name text not null);
create table users (id int, email text unique);::Rejects two rows with the same email.::Constraints::create table users (id int, email text unique);
create table items (id int, price int default 0);::Fills in 0 when no price is given.::Constraints::create table items (id int, price int default 0);
create table items (id int, price int check (price >= 0));::Rejects negative prices.::Constraints::create table items (id int, price int check (price >= 0));
alter table users drop column email;::Removes a column from a table.::Changing tables::alter table users drop column email;
alter table users rename column name to fullname;::Renames a column.::Changing tables::alter table users rename column name to fullname;
drop database school;::Deletes a whole database with everything in it.::Databases::drop database school;
show tables;::Lists the tables of the current database (MySQL).::Databases::show tables;
describe users;::Shows the columns and types of a table.::Databases::describe users;
insert into users select * from old_users;::Copies rows from another table.::Adding data::insert into users select * from old_users;
update items set price = price * 2;::Changes every row, since there is no where.::Changing data::update items set price = price * 2;
revoke select on users from bob;::Takes a permission back from a user.::Permissions::revoke select on users from bob;
savepoint sp1;::Marks a point in a transaction that you can roll back to.::Transactions::savepoint sp1;
#net|Networking|Tools, protocols and the vocabulary of how networks work.
ping 8.8.8.8::Tests whether a host answers and how long the trip takes.::Windows, Linux, macOS::C:\> ping 8.8.8.8
ping -t 192.168.1.1::Keeps pinging until you stop it with Ctrl+C. Windows only.::Windows command prompt::C:\> ping -t 192.168.1.1
tracert google.com::Shows every router hop to a destination. Windows name for traceroute.::Windows command prompt::C:\> tracert google.com
ipconfig /all::Shows full network details: IP, MAC, gateway, DNS and DHCP.::Windows command prompt::C:\> ipconfig /all
ipconfig /release::Gives up the current DHCP address.::Windows command prompt::C:\> ipconfig /release
ipconfig /renew::Asks the DHCP server for a new address.::Windows command prompt::C:\> ipconfig /renew
ipconfig /flushdns::Clears the DNS cache.::Windows command prompt::C:\> ipconfig /flushdns
nslookup example.com::Asks a DNS server for the IP address of a name.::DNS troubleshooting::C:\> nslookup example.com
dig example.com::A detailed DNS lookup tool.::Linux and macOS::$ dig example.com
netstat -an::Lists open connections and listening ports as numbers.::Checking connections::C:\> netstat -an
arp -a::Shows the table of IP to MAC address matches.::Local network checks::C:\> arp -a
nmap -sV 192.168.1.0/24::Scans a network, listing open ports and service versions. Only scan networks you own.::Security checks::$ nmap -sV 192.168.1.0/24
telnet 10.0.0.1 23::Opens an unencrypted remote session to a port.::Port tests::$ telnet 10.0.0.1 23
ssh -p 2222 user@host::Connects over SSH using a non-default port.::Remote login::$ ssh -p 2222 user@host
curl -v https://example.com::Makes a web request and prints the whole conversation.::Testing web servers::$ curl -v https://example.com
route print::Shows the routing table of a Windows computer.::Windows command prompt::C:\> route print
tcpdump -i eth0 port 80::Captures packets on one interface and port.::Packet analysis::$ sudo tcpdump -i eth0 port 80
getmac::Shows the MAC addresses of this computer's adapters.::Windows command prompt::C:\> getmac
subnet mask::Splits an IP address into network and host parts.::Layer 3 addressing::255.255.255.0 means a /24 network::t
default gateway::The router a host sends traffic to when the destination is outside its network.::Host settings::Gateway 192.168.1.1::t
dhcp::Protocol that hands out IP addresses and settings automatically.::Layer 7, UDP ports 67 and 68::A laptop joins Wi-Fi and receives 192.168.1.23::t
dns::System that turns names into IP addresses.::Layer 7, port 53::example.com resolves to 93.184.216.34::t
nat::Rewrites private addresses to a public one at the network edge.::Routers and firewalls::192.168.1.5 appears as 203.0.113.9 on the internet::t
vlan::A virtual LAN: a separate broadcast domain on shared switches.::Layer 2 switching::VLAN 10 for sales, VLAN 20 for IT::t
ospf::A link-state routing protocol that finds the shortest path using cost.::Inside a company network::Routers share maps and run SPF::t
bgp::The protocol that exchanges routes between networks across the internet.::Between ISPs::An ISP announces its address blocks::t
tcp::Reliable, ordered transport that sets up a connection first.::Layer 4::Web, email and file transfer::t
udp::Fast, connectionless transport with no delivery guarantee.::Layer 4::Video calls, DNS and games::t
ip address::A number that identifies a device on a network.::Layer 3::192.168.1.10 is a typical IPv4 address::t
mac address::A hardware address burned into a network card.::Layer 2::00:1A:2B:3C:4D:5E::t
broadcast::A message sent to every device on the local network.::Layer 2 and 3::ARP asks who has 192.168.1.1 to everyone::t
multicast::A message sent to a chosen group of receivers.::Layer 3::Video streams and OSPF hellos::t
mtu::Largest packet size a link will carry without splitting.::Layer 2::Ethernet's MTU is 1500 bytes::t
ttl::A hop counter that kills packets stuck in loops.::Layer 3::Each router lowers TTL by one::t
cidr::Writing addresses with a prefix length instead of classes.::Addressing::192.168.1.0/24::t
vlsm::Using different subnet sizes inside one network to save addresses.::Subnet design::A /30 for a router link, a /24 for a LAN::t
arp::Finds the MAC address that belongs to an IP address.::Between Layers 2 and 3::Who has 192.168.1.1? Tell 192.168.1.10::t
icmp::The protocol for error and test messages.::Layer 3::Ping uses echo request and reply::t
https::Web traffic protected by TLS encryption.::Layer 7, port 443::https://example.com::t
ssh::Encrypted remote login and file transfer.::Layer 7, port 22::ssh admin@10.0.0.1::t
tftp::Simple file transfer with no login, used to move IOS images.::Layer 7, UDP port 69::Copying an IOS image from a TFTP server to flash memory::t
smtp::The protocol that sends email between servers.::Layer 7, port 25::A mail server sends to another::t
snmp::Protocol for monitoring and managing network devices.::Layer 7, UDP port 161::A monitoring tool polls a switch's traffic::t
ntp::Protocol that keeps clocks in sync.::Layer 7, UDP port 123::Routers get the time from 10.0.0.1::t
ipv6::The 128-bit successor to IPv4.::Layer 3::2001:db8:0:1:0:0:0:1 is an IPv6 address::t
osi model::A seven-layer way to describe how networks work.::Study and troubleshooting::Physical, data link, network, transport, session, presentation, application::t
firewall::A device that allows or blocks traffic by rules.::Network edge::Block port 23, allow port 443::t
vpn::An encrypted tunnel across a public network.::Remote access::An employee connects to the office from home::t
qos::Giving some traffic priority over other traffic.::Switches and routers::Voice gets priority over downloads::t
stp::Stops switching loops by blocking redundant links.::Layer 2::The root bridge is the center of the tree::t
lacp::Bundles several links into one logical link.::Layer 2::Two 1 Gb/s ports act as one 2 Gb/s link::t
latency::The delay between sending and receiving.::Performance::Ping shows 24 ms::t
bandwidth::The maximum amount of data a link can carry per second.::Performance::A 1 Gb/s Ethernet link::t
jitter::Variation in latency from packet to packet.::Voice and video::Choppy calls::t
three-way handshake::The SYN, SYN-ACK, ACK exchange that opens a TCP connection.::Layer 4::A browser connects to a web server::t
router::Connects different networks and forwards packets between them using IP addresses.::Layer 3::Your home router joins your LAN to the internet::t
switch::Connects devices in one LAN and forwards frames by MAC address.::Layer 2::Computers in an office plug into a switch::t
hub::An old device that repeats every signal to all ports. It has no intelligence.::Layer 1::Replaced by switches in most networks::t
lan::A local area network: devices close together, such as in one building.::Network types::Your home Wi-Fi and wired devices::t
wan::A wide area network linking sites across long distances.::Network types::Two offices joined over an ISP link::t
packet::A small chunk of data sent across a network with an address on it.::Layer 3::A web page arrives as many packets::t
protocol::A set of rules that devices follow to talk to each other.::All layers::HTTP, TCP and IP are protocols::t
isp::An internet service provider: the company that connects you to the internet.::The network edge::Your home router connects to your ISP::t
ethernet::The standard technology for wired local networks.::Layers 1 and 2::A cable with an RJ-45 plug::t
ftp::File Transfer Protocol: moves files between computers, port 21.::Application layer::Uploading a website to a server::t
http::The protocol web pages travel with, port 80, not encrypted.::Application layer::http://example.com::t
imap::Lets email programs read mail that stays on the server.::Email::Phone and laptop see the same inbox::t
pop3::Downloads email to one device and usually removes it from the server.::Email::Old style mail download::t
rdp::Remote Desktop Protocol: shows another Windows computer's screen, port 3389.::Remote access::Fixing a server from home::t
syslog::The standard way for devices to send log messages to a log server.::Monitoring::A switch reports a port error::t
rip::A simple routing protocol that counts hops, with a maximum of 15.::Routing::Small lab networks::t
eigrp::Cisco's fast routing protocol that uses bandwidth and delay.::Routing::Cisco-only networks::t
loopback::The address 127.0.0.1 that points to your own computer.::Addressing::ping 127.0.0.1 tests your network card::t
apipa::The self-assigned 169.254.x.x address used when no DHCP server answers.::Addressing::A PC with no network shows 169.254.10.5::t
private ip::Address ranges such as 192.168.x.x that are not routed on the internet.::Addressing::Home routers use 192.168.0.0/16::t
default route::The route 0.0.0.0/0 that is used when nothing more specific matches.::Routing::Traffic to the internet leaves by it::t
collision domain::The group of devices whose frames can collide; every switch port is its own.::Switching::A hub is one big collision domain::t
broadcast domain::All devices that receive the same broadcast; a router or a VLAN splits it.::Switching::Each VLAN is its own domain::t
access point::A device that connects wireless clients to the wired network.::Wireless::The Wi-Fi box in the ceiling::t
poe::Power over Ethernet: sends power to phones and cameras through the data cable.::Switching::An IP phone with one cable::t
ssid::The name of a Wi-Fi network.::Wireless::HomeNet-5G::t
wpa3::The newest Wi-Fi security standard.::Wireless::Choose it on the access point::t
wi-fi::Wireless networking that uses radio waves instead of cables.::Wireless::Laptops and phones::t
dmz::A separate zone for public servers, kept apart from the internal LAN.::Security::The web server sits in the DMZ::t
proxy::A server that makes web requests on behalf of clients.::Security::A school filters websites with it::t
load balancer::Spreads incoming traffic over several servers.::Performance::A busy shop uses three web servers::t
ids::Intrusion detection system: watches traffic and raises alerts.::Security::It warns about a port scan::t
acl::Access control list: a list of permit and deny rules.::Security::Block Telnet, allow web::t
port number::A number that picks the service on a host, like 80 or 443.::Transport layer::https uses 443::t
ipconfig::Shows the network settings of a Windows computer.::Windows command line::C:\> ipconfig
netstat::Lists the active connections and open ports.::Command line::C:\> netstat
tracert::Shows every router between you and a destination, on Windows.::Windows command line::C:\> tracert google.com
traceroute::Shows every router on the path to a destination, on Linux and macOS.::Linux terminal::$ traceroute google.com
nslookup::Looks up the IP address of a name using DNS.::Command line::C:\> nslookup example.com
ifconfig::Shows or sets the network settings on older Linux and macOS.::Linux terminal::$ ifconfig
systeminfo::Shows details about a Windows computer, such as the version and uptime.::Windows command line::C:\> systeminfo
tasklist::Lists the programs running on Windows.::Windows command line::C:\> tasklist
hostname::Prints the name of the computer.::Command line::C:\> hostname
#git|Git|Version control: track changes, branch and share code.
git init::Turns a folder into a new Git repository.::Starting a project::$ git init
git clone https://github.com/user/repo.git::Copies a remote repository to your computer.::Getting started::$ git clone https://github.com/user/repo.git
git status::Shows which files are changed, staged or untracked.::Any time::$ git status
git add .::Stages every change so it goes into the next commit.::Before committing::$ git add .
git commit -m 'fix bug'::Saves staged changes with a message.::After staging::$ git commit -m 'fix bug'
git push origin main::Uploads your commits to the main branch of the remote.::Sharing work::$ git push origin main
git pull::Downloads new commits and merges them into your branch.::Getting updates::$ git pull
git fetch::Downloads new commits without merging them.::Checking for updates::$ git fetch
git branch feature::Creates a new branch.::Starting new work::$ git branch feature
git checkout -b feature::Creates a branch and switches to it.::Starting new work::$ git checkout -b feature
git switch main::Moves to another branch.::Changing branch::$ git switch main
git merge feature::Brings another branch's changes into the current one.::Finishing a feature::$ git merge feature
git log --oneline::Shows history as one short line per commit.::Reviewing history::$ git log --oneline
git diff::Shows exactly what changed but is not staged yet.::Before staging::$ git diff
git stash::Sets aside uncommitted changes so you can switch tasks.::Interrupted work::$ git stash
git stash pop::Brings back the most recently stashed changes.::After switching back::$ git stash pop
git remote add origin https://github.com/user/repo.git::Links your local repository to a remote one.::Connecting to GitHub::$ git remote add origin https://github.com/user/repo.git
git reset --hard HEAD~1::Throws away the last commit and its changes.::Undoing work, carefully::$ git reset --hard HEAD~1
git revert HEAD::Makes a new commit that undoes the last one.::Undoing shared work safely::$ git revert HEAD
git rebase main::Replays your commits on top of the latest main.::Tidying history::$ git rebase main
git tag v1.0::Marks a commit with a name, such as a release.::Releases::$ git tag v1.0
git restore notes.txt::Discards uncommitted changes to a file.::Undoing edits::$ git restore notes.txt
git config --global user.name 'Ann'::Sets your name for all commits on this computer.::First-time setup::$ git config --global user.name 'Ann'
git cherry-pick abc123::Copies one commit onto the current branch.::Moving single fixes::$ git cherry-pick abc123
git blame app.js::Shows who last changed each line of a file.::Investigating changes::$ git blame app.js

git branch -d feature::Deletes a branch that is already merged.::Branches::$ git branch -d feature
git push -u origin main::Pushes and remembers origin/main as the default for next time.::Remotes::$ git push -u origin main
git log --graph --oneline::Draws the history as a graph of branches.::History::$ git log --graph --oneline
git show HEAD::Shows the latest commit and its changes.::History::$ git show HEAD
git commit --amend::Changes the last commit, for example to fix its message.::Fixing mistakes::$ git commit --amend
git rm old.txt::Deletes a file and stages the deletion.::Working tree::$ git rm old.txt
git mv a.txt b.txt::Renames a file and stages the rename.::Working tree::$ git mv a.txt b.txt
git reflog::Lists where HEAD has been, so lost commits can be found again.::Fixing mistakes::$ git reflog
git clean -fd::Deletes untracked files and folders.::Working tree::$ git clean -fd
git diff --staged::Shows the changes that are staged for the next commit.::History::$ git diff --staged
git remote -v::Lists the remote names and their URLs.::Remotes::$ git remote -v
git branch -a::Lists local and remote branches.::Branches::$ git branch -a
git stash list::Lists all saved stashes.::Fixing mistakes::$ git stash list
git checkout main::Switches to the main branch.::Branches::$ git checkout main
git commit -am 'update'::Stages tracked changes and commits them in one step.::Saving work::$ git commit -am 'update'
git bisect start::Starts a binary search for the commit that broke something.::History::$ git bisect start
git push --force-with-lease::Overwrites the remote only if nobody else pushed meanwhile.::Remotes::$ git push --force-with-lease
.gitignore::A file listing paths that Git should never track.::Project root::node_modules/::t
#ee|Electrical|Circuit laws, formulas and the vocabulary of electrical engineering.
V = I * R::Ohm's law: the voltage across a resistor equals the current through it times its resistance.::DC circuit analysis::A 2 A current through 5 ohms gives V = 2 * 5 = 10 V::f
I = V / R::Ohm's law rearranged to find the current.::DC circuit analysis::10 V across 5 ohms gives I = 10 / 5 = 2 A::f
R = V / I::Ohm's law rearranged to find the resistance.::Measuring a component::12 V and 3 A means R = 12 / 3 = 4 ohms::f
P = V * I::Electrical power is voltage times current, measured in watts.::Power calculations::12 V at 2 A gives P = 12 * 2 = 24 W::f
P = I^2 * R::Power lost in a resistor, from the current and the resistance.::Heat in resistors::3 A through 10 ohms gives P = 9 * 10 = 90 W::f
P = V^2 / R::Power in a resistor, from the voltage and the resistance.::Heat in resistors::10 V across 5 ohms gives P = 100 / 5 = 20 W::f
W = P * t::Energy equals power multiplied by time.::Energy bills::A 100 W lamp for 10 s uses W = 100 * 10 = 1000 J::f
I = Q / t::Current is the charge that flows past a point per unit of time.::Basic definitions::6 C in 2 s is I = 6 / 2 = 3 A::f
G = 1 / R::Conductance is the inverse of resistance, measured in siemens.::Parallel circuits::A 4 ohm resistor has G = 1 / 4 = 0.25 S::f
R = rho * L / A::Wire resistance grows with resistivity and length, and falls with cross-section area.::Choosing cables::Longer or thinner wire has more resistance::f
Rt = R1 + R2 + R3::Resistors in series add up to the total resistance.::Series circuits::10 + 20 + 30 ohms in series is 60 ohms::f
1 / Rt = 1 / R1 + 1 / R2::For parallel resistors, the reciprocals of the resistances add.::Parallel circuits::Two 10 ohm resistors in parallel give 5 ohms::f
Rt = R1 * R2 / (R1 + R2)::Product over sum: the shortcut for two parallel resistors.::Parallel circuits::6 and 3 ohms in parallel give 18 / 9 = 2 ohms::f
Vout = Vin * R2 / (R1 + R2)::The voltage divider: the output is the share of the input across R2.::Sensor and reference circuits::10 V across 1k and 4k gives 8 V at the output::f
Iout = Iin * R1 / (R1 + R2)::The current divider: current splits in inverse proportion to resistance.::Parallel branches::A 9 A source into 3 and 6 ohms sends 6 A through the 3 ohm::f
sum(I_in) = sum(I_out)::Kirchhoff's current law: currents entering a node equal currents leaving it.::Node analysis::3 A and 2 A flow in, so 5 A must flow out::f
sum(V) = 0::Kirchhoff's voltage law: the voltages around any closed loop add up to zero.::Loop analysis::A 12 V source and drops of 5 V and 7 V sum to zero::f
Q = C * V::The charge stored on a capacitor equals its capacitance times the voltage.::Capacitors::10 uF at 5 V stores Q = 50 uC::f
E = 0.5 * C * V^2::The energy stored in a capacitor.::Capacitors::1 mF at 10 V stores 0.5 * 0.001 * 100 = 0.05 J::f
E = 0.5 * L * I^2::The energy stored in an inductor's magnetic field.::Inductors::2 H carrying 3 A stores 0.5 * 2 * 9 = 9 J::f
i = C * dv/dt::The current in a capacitor depends on how fast its voltage changes.::Capacitors in AC circuits::A rising voltage drives current into the capacitor::f
v = L * di/dt::The voltage across an inductor depends on how fast its current changes.::Inductors in AC circuits::Switching off an inductor makes a voltage spike::f
tau = R * C::The time constant of an RC circuit: the time to reach about 63 percent of the final value.::Charging and discharging::10k and 100 uF give tau = 1 s::f
tau = L / R::The time constant of an RL circuit.::Inductor circuits::1 H and 100 ohms give tau = 0.01 s::f
f = 1 / T::Frequency in hertz is the inverse of the period in seconds.::AC signals::A 20 ms period is 50 Hz::f
XC = 1 / (2 * pi * f * C)::Capacitive reactance falls as frequency or capacitance rises.::AC circuits::1 uF at 1 kHz is about 159 ohms::f
XL = 2 * pi * f * L::Inductive reactance rises with frequency and inductance.::AC circuits::10 mH at 1 kHz is about 63 ohms::f
Z = R + j * X::Impedance combines resistance and reactance as a complex number.::AC circuit analysis::R = 3 and X = 4 give Z = 3 + j * 4::f
Z = sqrt(R^2 + X^2)::The magnitude of the impedance.::AC circuit analysis::3 and 4 give a magnitude of 5 ohms::f
fr = 1 / (2 * pi * sqrt(L * C))::The resonant frequency of an LC circuit.::Radio tuning and filters::1 mH and 1 uF resonate near 5 kHz::f
Vrms = Vpeak / sqrt(2)::The RMS value of a sine wave is its peak divided by the square root of 2.::Mains and AC measurements::A 325 V peak sine is about 230 V RMS::f
P = V * I * cos(phi)::Real power in AC: apparent power times the power factor.::AC power::230 V and 5 A at 0.8 power factor gives 920 W::f
S = V * I::Apparent power in volt-amperes, ignoring the phase angle.::AC power::230 V at 5 A is 1150 VA::f
Vp / Vs = Np / Ns::A transformer's voltage ratio equals its turns ratio.::Transformers::A 10:1 turns ratio steps 230 V down to 23 V::f
Av = Vout / Vin::Voltage gain is the output voltage divided by the input voltage.::Amplifiers::1 V in and 10 V out is a gain of 10::f
dB = 20 * log10(Vout / Vin)::Gain in decibels from a voltage ratio.::Amplifiers and filters::A voltage ratio of 10 is 20 dB::f
Rth = Voc / Isc::Thevenin resistance: open-circuit voltage divided by short-circuit current.::Circuit simplification::12 V open and 4 A short give Rth = 3 ohms::f
Ic = beta * Ib::A bipolar transistor's collector current is its gain times the base current.::Transistors::Ib = 0.1 mA and beta = 100 give Ic = 10 mA::f
Ie = Ib + Ic::The emitter current of a bipolar transistor is the sum of base and collector currents.::Transistors::10 mA plus 0.1 mA is 10.1 mA::f
ohms law::The rule linking voltage, current and resistance in a conductor.::Every circuit::Double the voltage and the current doubles::t
kirchhoffs current law::The sum of currents into a node is zero. Charge does not pile up.::Node analysis::At a junction, what flows in flows out::t
kirchhoffs voltage law::The sum of voltages around a closed loop is zero. Energy is conserved.::Loop analysis::Source voltage equals the sum of the drops::t
thevenin equivalent::Any linear circuit seen from two terminals can be replaced by one voltage source and one series resistor.::Circuit simplification::Finding the load current for different loads::t
norton equivalent::Any linear circuit seen from two terminals can be replaced by one current source and one parallel resistor.::Circuit simplification::The dual of the Thevenin equivalent::t
superposition::In a linear circuit, find the effect of each source alone and add the results.::Circuits with several sources::Turn off all sources but one, solve, repeat::t
mesh analysis::Solve a circuit by writing Kirchhoff's voltage law for each loop.::Planar circuits::Two loops give two equations::t
nodal analysis::Solve a circuit by writing Kirchhoff's current law for each node.::Circuits with many branches::Three nodes give two equations::t
capacitor::A component that stores energy in an electric field between two plates.::Filters and timing::Smoothing the output of a power supply::t
inductor::A component that stores energy in a magnetic field around a coil.::Filters and power supplies::A choke in a switching regulator::t
diode::A component that conducts current in one direction only.::Rectifiers and protection::Turning AC into DC::t
transistor::A semiconductor part that works as a switch or amplifier.::Amplifiers and logic::A BJT switching a relay::t
op amp::A high-gain amplifier with two inputs, used with feedback to build circuits.::Analog electronics::An inverting amplifier with two resistors::t
impedance::The total opposition to AC current, combining resistance and reactance.::AC circuits::Measured in ohms::t
reactance::The opposition to AC current from capacitors and inductors, with no heat loss.::AC circuits::Capacitive and inductive reactance::t
resonance::The frequency at which the inductive and capacitive reactances cancel.::LC circuits::A radio tuner picks one station::t
power factor::The ratio of real power to apparent power, from 0 to 1.::AC power::Motors lower the power factor::t
short circuit::A path of almost zero resistance, so a very large current flows.::Faults::A wire across the supply::t
open circuit::A broken path, so no current flows.::Faults::A blown fuse or a loose wire::t
ground::The common reference point of a circuit, taken as zero volts.::Circuit design::The negative rail of a battery supply::t
rms::Root mean square: the AC value that heats a resistor as much as the same DC value.::AC measurements::Mains is 230 V RMS::t
Ceq = C1 + C2::Capacitors in parallel add their capacitance.::Parallel capacitors::Ceq = 10uF + 22uF = 32uF::f
Ceq = C1 * C2 / (C1 + C2)::Two capacitors in series combine like parallel resistors.::Series capacitors::10uF and 10uF in series give 5uF::f
Leq = L1 + L2::Inductors in series add their inductance.::Series inductors::Leq = 2mH + 3mH = 5mH::f
Vc = V * (1 - e^(-t / tau))::The voltage of a capacitor while it charges through a resistor.::RC charging::After 1 tau it reaches 63 percent::f
Vc = V * e^(-t / tau)::The voltage of a capacitor while it discharges.::RC discharging::After 1 tau it falls to 37 percent::f
Q = XL / R::The quality factor of a series resonant circuit.::Resonant circuits::A high Q means a narrow, sharp peak::f
eta = Pout / Pin::Efficiency: the useful output power divided by the input power.::Power supplies::A charger with 8 W out and 10 W in is 80 percent::f
I = V / Z::Ohm's law for AC circuits, using impedance instead of resistance.::AC analysis::230 V across 46 ohms gives 5 A::f
Vout = -Rf / Rin * Vin::The output of an inverting op amp.::Op amp circuits::Rf = 10k and Rin = 1k gives a gain of -10::f
Vout = (1 + Rf / Rin) * Vin::The output of a non-inverting op amp.::Op amp circuits::Rf = 9k and Rin = 1k gives a gain of 10::f
Ib = (Vin - 0.7) / Rb::The base current of a silicon transistor with its 0.7 V drop.::Transistor biasing::(5 - 0.7) / 43k = 0.1 mA::f
color code::The coloured bands on a resistor that tell its value.::Basic components::Brown, black, red means 1 kilo-ohm::t
led::Light emitting diode: a diode that gives off light when current flows one way.::Components::Needs a series resistor::t
fuse::A part that melts and opens the circuit when the current is too high.::Protection::A 10 A fuse in a plug::t
relay::A switch that is moved by an electromagnet, so a small current controls a big one.::Components::Switching a car horn::t
zener diode::A diode made to conduct backwards at a set voltage, used to hold a voltage steady.::Voltage regulation::A 5.1 V zener::t
rectifier::A circuit that turns AC into DC using diodes.::Power supplies::The bridge rectifier in a phone charger::t
ammeter::A meter that measures current and is connected in series.::Instruments::Placed in the wire::t
voltmeter::A meter that measures voltage and is connected in parallel.::Instruments::Placed across a part::t
multimeter::One meter that measures voltage, current and resistance.::Instruments::Checking a battery::t
oscilloscope::An instrument that draws voltage against time as a picture.::Instruments::Seeing a sine wave::t
ac::Alternating current: it changes direction again and again.::Basics::Mains power::t
dc::Direct current: it flows in one direction only.::Basics::A battery::t
phase::How far along its cycle a wave is, measured in degrees.::AC analysis::Voltage and current 90 degrees apart in a capacitor::t
hertz::The unit of frequency: one cycle per second.::AC analysis::Mains is 50 Hz::t
#cyber|Cyber|Defend systems and data: threats, cryptography, access control and the tools that protect them.
sha256sum file.iso::Prints the SHA-256 hash of a file so you can check it was not changed.::Linux terminal::$ sha256sum file.iso
md5sum file.iso::Prints the MD5 hash of a file. It is fast but too weak for security use.::Linux terminal::$ md5sum file.iso
Get-FileHash file.iso -Algorithm SHA256::Computes a file hash in Windows PowerShell.::PowerShell::PS> Get-FileHash file.iso -Algorithm SHA256
openssl rand -hex 16::Makes 16 random bytes shown as hex, good for keys and tokens.::Linux terminal::$ openssl rand -hex 16
openssl genrsa -out key.pem 2048::Creates a 2048-bit RSA private key.::Linux terminal::$ openssl genrsa -out key.pem 2048
openssl x509 -in cert.pem -text -noout::Shows what is inside a certificate: owner, issuer and dates.::Linux terminal::$ openssl x509 -in cert.pem -text -noout
openssl s_client -connect example.com:443::Opens a TLS connection and shows the server's certificate.::Linux terminal::$ openssl s_client -connect example.com:443
openssl enc -aes-256-cbc -salt -in a.txt -out a.enc::Encrypts a file with AES-256 and a password.::Linux terminal::$ openssl enc -aes-256-cbc -salt -in a.txt -out a.enc
gpg --gen-key::Creates a new GPG key pair for encrypting and signing.::Linux terminal::$ gpg --gen-key
gpg --encrypt --recipient alice file.txt::Encrypts a file so that only Alice can open it.::Linux terminal::$ gpg --encrypt --recipient alice file.txt
gpg --verify file.sig::Checks a digital signature against the file.::Linux terminal::$ gpg --verify file.sig
ssh-keygen -t ed25519::Creates an SSH key pair with a modern algorithm.::Linux terminal::$ ssh-keygen -t ed25519
chmod 700 ~/.ssh::Makes your SSH folder private to you.::Linux terminal::$ chmod 700 ~/.ssh
sudo chmod 600 ~/.ssh/id_ed25519::Lets only you read your private key. SSH refuses keys that are too open.::Linux terminal::$ sudo chmod 600 ~/.ssh/id_ed25519
sudo passwd -l alice::Locks a user account so the password no longer works.::Linux terminal::$ sudo passwd -l alice
sudo apt update && sudo apt upgrade::Refreshes the package list and installs security patches.::Debian and Ubuntu::$ sudo apt update && sudo apt upgrade
sudo ufw enable::Turns on the Ubuntu firewall.::Linux terminal::$ sudo ufw enable
sudo ufw default deny incoming::Blocks all incoming traffic unless a rule allows it.::Linux terminal::$ sudo ufw default deny incoming
sudo iptables -L -n::Lists the firewall rules with numeric addresses.::Linux terminal::$ sudo iptables -L -n
sudo fail2ban-client status sshd::Shows which IP addresses fail2ban has banned for SSH.::Linux terminal::$ sudo fail2ban-client status sshd
sudo tail -f /var/log/auth.log::Watches login attempts as they happen.::Linux terminal::$ sudo tail -f /var/log/auth.log
sudo lastb::Lists failed login attempts.::Linux terminal::$ sudo lastb
last -a::Lists recent logins and where they came from.::Linux terminal::$ last -a
sudo ss -tulnp::Lists listening ports together with the program that owns each.::Linux terminal::$ sudo ss -tulnp
nmap -sV 192.168.1.10::Finds open ports and service versions on a host you own or may test.::Linux terminal::$ nmap -sV 192.168.1.10
nmap -p 1-1024 192.168.1.10::Scans the first 1024 ports of a host you may test.::Linux terminal::$ nmap -p 1-1024 192.168.1.10
tcpdump -i eth0 -w capture.pcap::Saves network packets to a file for later analysis.::Linux terminal::$ sudo tcpdump -i eth0 -w capture.pcap
clamscan -r /home::Scans a folder and its subfolders for malware with ClamAV.::Linux terminal::$ clamscan -r /home
sudo rkhunter --check::Checks the system for known rootkits.::Linux terminal::$ sudo rkhunter --check
lynis audit system::Audits the security settings of the system and suggests fixes.::Linux terminal::$ sudo lynis audit system
netsh advfirewall show allprofiles::Shows the Windows firewall state for every profile.::Windows command line::C:\> netsh advfirewall show allprofiles
whoami /priv::Shows the privileges of the current Windows user.::Windows command line::C:\> whoami /priv
cia triad::The three goals of security: confidentiality, integrity and availability.::Core ideas::Every control protects at least one of the three::t
confidentiality::Only the right people can read the data.::CIA triad::Encryption protects it::t
integrity::The data has not been changed by anyone who should not change it.::CIA triad::A hash shows if a file was altered::t
availability::Systems and data are there when they are needed.::CIA triad::Backups and spare servers help::t
threat::Anything that could harm a system, such as an attacker or a fire.::Risk analysis::Ransomware gangs::t
vulnerability::A weakness that a threat can use.::Risk analysis::An unpatched server::t
risk::The chance that a threat uses a vulnerability, and how bad the result would be.::Risk analysis::Likelihood times impact::t
attack surface::All the places where an attacker could try to get in.::Core ideas::Open ports, apps and users::t
zero-day::A flaw that attackers know about before the maker has a fix.::Core ideas::No patch exists yet::t
least privilege::Give users and programs only the access they need and no more.::Access control::A cashier cannot edit prices::t
defense in depth::Use several layers of protection so one failure is not the end.::Core ideas::Firewall, antivirus and backups together::t
social engineering::Tricking people instead of breaking software.::Attacks::A fake call from the help desk::t
phishing::A fake message that tries to steal passwords or make you click a bad link.::Attacks::An email pretending to be your bank::t
spear phishing::A phishing message aimed at one person, using details about them.::Attacks::An email that names your manager and project::t
vishing::Phishing by phone call.::Attacks::A caller says your account is blocked::t
malware::Software made to harm, spy on or take control of a device.::Attacks::Viruses, trojans and ransomware::t
ransomware::Malware that locks your files and demands money to unlock them.::Attacks::A file server with every file encrypted::t
trojan::Malware that hides inside a program that looks useful.::Attacks::A free tool with a secret backdoor::t
computer worm::Malware that spreads from computer to computer by itself.::Attacks::It travels through open network shares::t
botnet::A group of infected devices controlled by an attacker.::Attacks::Thousands of hacked cameras::t
ddos::An attack that floods a service with traffic from many sources so real users cannot get in.::Attacks::A shop website goes down on sale day::t
man-in-the-middle::An attacker secretly sits between two parties and reads or changes their traffic.::Attacks::A fake Wi-Fi hotspot in a cafe::t
sql injection::An attack that sneaks database commands into an input field. Parameterised queries stop it.::Web attacks::A login form that runs whatever is typed::t
cross-site scripting::An attack that makes a website show a visitor attacker-written script. Escaping output stops it.::Web attacks::A comment box that runs code::t
csrf::Cross-site request forgery: tricks a logged-in user's browser into sending an unwanted request.::Web attacks::Anti-CSRF tokens stop it::t
brute force::Trying many passwords or keys until one works. Lockouts and long passwords slow it.::Attacks::Guessing every four-digit PIN::t
credential stuffing::Trying passwords leaked from one site on many other sites.::Attacks::Why every site needs its own password::t
keylogger::Malware or hardware that records what you type.::Attacks::It captures a bank password::t
rootkit::Malware that hides itself deep in the system and keeps access.::Attacks::It hides its own files and processes::t
spoofing::Pretending to be someone else, such as a fake sender address or IP address.::Attacks::An email that looks like it came from the CEO::t
insider threat::A risk that comes from people inside the organisation.::Attacks::An employee who copies customer data::t
encryption::Scrambling data so that only someone with the key can read it.::Cryptography::HTTPS, disk encryption::t
hashing::A one-way function that turns data into a fixed-size fingerprint.::Cryptography::Storing password fingerprints, not passwords::t
salting::Adding random data to a password before hashing so equal passwords give different hashes.::Cryptography::Stops rainbow table attacks::t
symmetric key::One shared secret key that both encrypts and decrypts. It is fast.::Cryptography::AES::t
asymmetric key::A pair of keys: a public one to encrypt and a private one to decrypt.::Cryptography::RSA::t
public key::The half of a key pair that anyone may have.::Cryptography::Published in a certificate::t
digital signature::Proves who sent a message and that it was not changed, made with a private key.::Cryptography::A signed software update::t
digital certificate::A file that links a public key to an identity, signed by a trusted authority.::Cryptography::The padlock in the browser::t
tls::Transport Layer Security: encrypts traffic between a client and a server.::Cryptography::The S in HTTPS::t
pki::Public key infrastructure: the system of authorities and certificates that builds trust.::Cryptography::Certificate authorities::t
aes::The standard fast symmetric cipher, with 128, 192 or 256-bit keys.::Cryptography::Wi-Fi and disk encryption::t
rsa::A widely used asymmetric algorithm based on factoring large numbers.::Cryptography::Key sizes of 2048 bits and more::t
sha-256::A strong hash function that makes a 256-bit fingerprint.::Cryptography::Checking a download::t
mfa::Multi-factor authentication: proving who you are with two or more kinds of proof.::Authentication::Password plus a phone code::t
sso::Single sign-on: log in once to reach many apps.::Authentication::One company login for mail and chat::t
rbac::Role-based access control: permissions are given to roles, and users get roles.::Access control::The role Accountant can see invoices::t
kerberos::A ticket-based login protocol used in Windows domains.::Authentication::Active Directory::t
oauth::A standard that lets an app act for you without learning your password.::Authentication::Sign in with a social account::t
passkey::A passwordless login that uses a key pair stored on your device.::Authentication::A fingerprint unlocks the key::t
password manager::A program that stores long unique passwords for you.::Authentication::One master password opens the vault::t
biometrics::Identity checks using the body, like a fingerprint or face.::Authentication::Unlocking a phone::t
ips::Intrusion prevention system: watches traffic and blocks attacks as they happen.::Network defence::It drops a known exploit packet::t
waf::Web application firewall: filters web requests to block attacks like injection.::Network defence::In front of an online shop::t
nac::Network access control: only lets approved and healthy devices join the network.::Network defence::A guest laptop is put in a separate VLAN::t
honeypot::A decoy system that attracts attackers so you can watch and learn from them.::Network defence::A fake server with no real data::t
zero trust::A model where nothing is trusted by default and every request is checked.::Network defence::Verify the user and device each time::t
network segmentation::Splitting a network into zones so a breach cannot spread freely.::Network defence::Cameras on their own VLAN::t
next-gen firewall::A firewall that also understands applications, users and threats.::Network defence::It blocks one app but allows another::t
siem::Security information and event management: collects logs and raises alerts.::Monitoring::Alerts after 50 failed logins::t
soc::Security operations centre: the team that watches for attacks around the clock.::Monitoring::Analysts on night shift::t
incident response::The plan for finding, stopping and recovering from an attack.::Monitoring::Isolate, remove, restore, learn::t
forensics::Collecting and studying digital evidence without changing it.::Monitoring::Copying a disk before analysis::t
audit log::A record of who did what and when.::Monitoring::Admin logins are written to it::t
3-2-1 backup::Keep 3 copies on 2 kinds of media with 1 copy off site.::Recovery::Disk, NAS and cloud::t
patch management::Finding and installing security updates on time.::Operations::Monthly update window::t
vulnerability scan::An automated check that finds known weaknesses in systems.::Operations::A weekly scan of all servers::t
penetration test::An approved attack on your own systems to find weaknesses before real attackers do.::Operations::A hired tester tries to get in::t
red team::The group that plays the attacker in an approved exercise.::Operations::It tests how well you detect attacks::t
blue team::The group that defends and responds.::Operations::The SOC and the admins::t
sandbox::An isolated space where suspicious files can run safely.::Operations::Opening an unknown attachment::t
cve::A public ID for a known vulnerability.::Operations::CVE-2021-44228::t
cvss::A score from 0 to 10 for how severe a vulnerability is.::Operations::9.8 is critical::t
bug bounty::A reward paid to people who report security flaws responsibly.::Operations::A company pays a researcher::t
data breach::When protected data is seen or taken by someone who should not have it.::Core ideas::A leaked customer database::t
gdpr::The European law that protects personal data and demands breach reports.::Core ideas::Fines of up to 4 percent of turnover::t
endpoint protection::Security software on laptops and phones that detects and stops threats.::Operations::Antivirus with behaviour detection::t
#py|Python|Write and run Python: the basics, data types, control flow, functions, files and tools.
print('hello')::Shows text on the screen.::Basics::>>> print('hello')
name = input('Name? ')::Asks the user to type something and stores the answer.::Basics::>>> name = input('Name? ')
x = 5::Creates a variable called x with the value 5.::Basics::>>> x = 5
type(x)::Tells you which type a value has, such as int or str.::Basics::>>> type(x)
len('python')::Counts the characters in text or the items in a list.::Basics::>>> len('python')
int('42')::Converts text into a whole number.::Basics::>>> int('42')
str(42)::Converts a value into text.::Basics::>>> str(42)
float('3.14')::Converts text into a decimal number.::Basics::>>> float('3.14')
round(3.14159, 2)::Rounds a number to 2 decimal places.::Basics::>>> round(3.14159, 2)
abs(-7)::Gives the number without its minus sign.::Basics::>>> abs(-7)
max(3, 9, 4)::Gives the largest of the values.::Basics::>>> max(3, 9, 4)
sum([1, 2, 3])::Adds up all the numbers in a list.::Basics::>>> sum([1, 2, 3])
list(range(5))::Makes the list 0, 1, 2, 3, 4.::Basics::>>> list(range(5))
'hello'.upper()::Returns the text in capital letters.::Strings::>>> 'hello'.upper()
'Hello'.lower()::Returns the text in small letters.::Strings::>>> 'Hello'.lower()
' hi '.strip()::Removes spaces from both ends of the text.::Strings::>>> ' hi '.strip()
'a,b,c'.split(',')::Cuts text into a list at every comma.::Strings::>>> 'a,b,c'.split(',')
','.join(['a', 'b'])::Glues a list of texts into one text.::Strings::>>> ','.join(['a', 'b'])
'hello'.replace('l', 'L')::Replaces every l with L.::Strings::>>> 'hello'.replace('l', 'L')
'py' in 'python'::Checks whether one text is inside another. Gives True or False.::Strings::>>> 'py' in 'python'
f'Hi {name}'::An f-string puts the value of a variable inside text.::Strings::>>> f'Hi {name}'
'hello'[0]::Gets the first character. Counting starts at 0.::Strings::>>> 'hello'[0]
'hello'[-1]::Gets the last character.::Strings::>>> 'hello'[-1]
nums = [3, 1, 2]::Creates a list of numbers.::Lists & tuples::>>> nums = [3, 1, 2]
nums.append(4)::Adds an item to the end of the list.::Lists & tuples::>>> nums.append(4)
nums.remove(1)::Removes the first item with that value.::Lists & tuples::>>> nums.remove(1)
nums.sort()::Sorts the list in place, smallest first.::Lists & tuples::>>> nums.sort()
nums.pop()::Removes and returns the last item.::Lists & tuples::>>> nums.pop()
nums[1:3]::A slice: the items at positions 1 and 2.::Lists & tuples::>>> nums[1:3]
[n * 2 for n in nums]::A list comprehension: builds a new list in one line.::Lists & tuples::>>> [n * 2 for n in nums]
sorted(nums, reverse=True)::Returns a new list sorted from largest to smallest.::Lists & tuples::>>> sorted(nums, reverse=True)
point = (3, 4)::Creates a tuple, a list that cannot be changed.::Lists & tuples::>>> point = (3, 4)
ages = {'Ann': 30, 'Bob': 25}::Creates a dictionary of key and value pairs.::Dicts & sets::>>> ages = {'Ann': 30, 'Bob': 25}
ages['Ann']::Looks up the value stored under a key.::Dicts & sets::>>> ages['Ann']
ages.get('Eve', 0)::Looks up a key and gives 0 instead of an error if it is missing.::Dicts & sets::>>> ages.get('Eve', 0)
ages['Eve'] = 22::Adds a new key or changes an existing one.::Dicts & sets::>>> ages['Eve'] = 22
del ages['Bob']::Deletes a key and its value.::Dicts & sets::>>> del ages['Bob']
ages.items()::Gives the key and value pairs, handy in a for loop.::Dicts & sets::>>> ages.items()
unique = set([1, 1, 2])::Makes a set: a collection with no duplicates.::Dicts & sets::>>> unique = set([1, 1, 2])
dict(zip(keys, vals))::Builds a dictionary from a list of keys and a list of values.::Dicts & sets::>>> dict(zip(keys, vals))
if x > 3: print('big')::Runs the code only when the condition is true.::Control flow::>>> if x > 3: print('big')
for i in range(3): print(i)::Repeats the code for each number from 0 to 2.::Control flow::>>> for i in range(3): print(i)
while n > 0: n -= 1::Repeats the code as long as the condition stays true.::Control flow::>>> while n > 0: n -= 1
label = 'adult' if age >= 18 else 'minor'::A one-line if and else that picks a value.::Control flow::>>> label = 'adult' if age >= 18 else 'minor'
for i, v in enumerate(nums): print(i, v)::Loops over items and their positions together.::Control flow::>>> for i, v in enumerate(nums): print(i, v)
any(n > 2 for n in nums)::True if at least one item meets the condition.::Control flow::>>> any(n > 2 for n in nums)
x > 1 and x < 10::Both conditions must be true.::Control flow::>>> x > 1 and x < 10
def add(a, b): return a + b::Defines a function that takes two values and gives back their sum.::Functions::>>> def add(a, b): return a + b
add = lambda a, b: a + b::A lambda is a small unnamed function written in one line.::Functions::>>> add = lambda a, b: a + b
def greet(name='world'): print(name)::A parameter with a default value used when none is given.::Functions::>>> def greet(name='world'): print(name)
def total(*nums): return sum(nums)::Takes any number of arguments as a tuple.::Functions::>>> def total(*nums): return sum(nums)
def show(**opts): print(opts)::Takes named arguments as a dictionary.::Functions::>>> def show(**opts): print(opts)
list(map(str, nums))::Applies a function to every item.::Functions::>>> list(map(str, nums))
open('a.txt').read()::Opens a file and reads all of its text.::Files & modules::>>> open('a.txt').read()
with open('a.txt') as f: data = f.read()::Opens a file and closes it by itself when done.::Files & modules::>>> with open('a.txt') as f: data = f.read()
with open('out.txt', 'w') as f: f.write('hi')::Writes text to a file, replacing what was there.::Files & modules::>>> with open('out.txt', 'w') as f: f.write('hi')
import os::Loads the os module for folders, paths and the system.::Files & modules::>>> import os
import random; random.randint(1, 6)::Picks a random whole number from 1 to 6.::Files & modules::>>> import random; random.randint(1, 6)
import math; math.sqrt(16)::Takes the square root of a number.::Files & modules::>>> import math; math.sqrt(16)
import json; json.dumps({'a': 1})::Turns a dictionary into JSON text.::Files & modules::>>> import json; json.dumps({'a': 1})
from datetime import datetime::Loads the datetime class to work with dates and times.::Files & modules::>>> from datetime import datetime
import sys; sys.argv::The list of arguments given on the command line.::Files & modules::>>> import sys; sys.argv
class Dog: pass::Defines a new class, a blueprint for objects.::Classes & errors::>>> class Dog: pass
class Puppy(Dog): pass::A class that inherits everything from Dog.::Classes & errors::>>> class Puppy(Dog): pass
rex = Dog()::Creates an object, also called an instance, of a class.::Classes & errors::>>> rex = Dog()
raise ValueError('bad input')::Stops the program with an error you choose.::Classes & errors::>>> raise ValueError('bad input')
assert x > 0::Stops with an error if the condition is false. Used for checks.::Classes & errors::>>> assert x > 0
isinstance(x, int)::Checks whether a value has a certain type.::Classes & errors::>>> isinstance(x, int)
python3 script.py::Runs a Python file.::Terminal::$ python3 script.py
python3::Starts the interactive Python prompt.::Terminal::$ python3
pip install requests::Installs a package from PyPI.::Terminal::$ pip install requests
pip list::Lists the installed packages.::Terminal::$ pip list
python3 -m venv venv::Creates a virtual environment in a folder called venv.::Terminal::$ python3 -m venv venv
source venv/bin/activate::Switches the terminal to use the virtual environment.::Terminal::$ source venv/bin/activate
pip freeze > requirements.txt::Saves the installed packages and versions to a file.::Terminal::$ pip freeze > requirements.txt
pip install -r requirements.txt::Installs everything listed in a requirements file.::Terminal::$ pip install -r requirements.txt
python3 -m http.server 8000::Starts a small web server for the current folder on port 8000.::Terminal::$ python3 -m http.server 8000
python3 -m unittest::Runs the unit tests of the project.::Terminal::$ python3 -m unittest
interpreter::The program that reads Python code and runs it line by line.::Concepts::python3 is the interpreter::t
indentation::The spaces at the start of a line. Python uses them to group code.::Concepts::The body of an if is indented::t
mutable::Can be changed after it is created, like a list.::Concepts::A list is mutable but a tuple is not::t
immutable::Cannot be changed after it is created, like a tuple or a string.::Concepts::You make a new string instead::t
iterable::Anything you can loop over, such as a list, a string or a range.::Concepts::for c in 'abc' loops over an iterable::t
base case::The simple case where a function that calls itself finally stops.::Concepts::factorial(0) returns 1::t
decorator::A function that wraps another function to add behaviour.::Concepts::@login_required above a function::t
generator::A function that gives values one at a time with yield, saving memory.::Concepts::Reading a huge file line by line::t
duck typing::An object is used by what it can do, not by what type it is.::Concepts::Anything with a read method works as a file::t
docstring::A text in triple quotes that explains a function.::Concepts::The first line inside a function::t
pep 8::The official style guide for writing Python code.::Concepts::Four spaces per indent::t
virtual environment::A private folder of packages so each project has its own versions.::Concepts::Created with python3 -m venv::t
pypi::The Python Package Index: the public store that pip downloads from.::Concepts::pip install requests::t
__init__::The method that sets up a new object when it is created.::Concepts::def __init__(self, name)::t
self::The name for the object a method is working on.::Concepts::self.name = name::t
type hints::Notes in the code that say which types a function expects.::Concepts::def add(a: int, b: int) -> int::t
list comprehension::A short way to build a list from another one inside brackets.::Concepts::[n * n for n in range(5)]::t
import sys::Loads the sys module for system settings and arguments.::Files & modules::>>> import sys
import json::Loads the json module to read and write JSON.::Files & modules::>>> import json
import math::Loads the math module with square roots, pi and more.::Files & modules::>>> import math
import random::Loads the random module for random numbers and choices.::Files & modules::>>> import random
import time::Loads the time module, for example to wait with sleep.::Files & modules::>>> import time
pip uninstall requests::Removes an installed package.::Terminal::$ pip uninstall requests
pip show requests::Shows the version and details of an installed package.::Terminal::$ pip show requests
pip install --upgrade pip::Updates pip itself to the newest version.::Terminal::$ pip install --upgrade pip
python --version::Shows which Python version is installed.::Terminal::$ python --version
pip --version::Shows the pip version and where it lives.::Terminal::$ pip --version
`;
const STUDY_DECKS = {};
(() => { let d = null; for (const l of STUDY_RAW.split('\n')) { if (!l) continue; if (l[0] === '#') { const [id, name, blurb] = l.slice(1).split('|'); d = STUDY_DECKS['study_' + id] = { name, blurb, items: [] }; continue; } const q = l.split('::'); d.items.push({ w: q[0], def: q[1], where: q[2], ex: q[3], pos: q[4] === 't' ? 'term' : q[4] === 'f' ? 'formula' : 'cmd' }); } })();
const STUDY_BASICS = new Set(['V = I * R', 'I = V / R', 'R = V / I', 'P = V * I', 'Rt = R1 + R2 + R3', 'ohms law', 'kirchhoffs current law', 'kirchhoffs voltage law', 'capacitor', 'inductor', 'diode', 'transistor', 'ground', 'short circuit', 'open circuit', 'impedance', 'rms', 'f = 1 / T', 'G = 1 / R', 'W = P * t', 'enable', 'configure terminal', 'hostname R1', 'exit', 'end', 'show version', 'show running-config', 'copy running-config startup-config', 'show ip interface brief', 'show ip route', 'ping 192.168.1.1', 'no shutdown', 'shutdown', 'line console 0', 'password cisco', 'login', 'enable secret cisco123', 'show vlan brief', 'vlan 10', 'name SALES', 'interface gigabitethernet 0/0',
  'ls', 'ls -la', 'pwd', 'cd ..', 'cd', 'cd /var/log', 'touch notes.txt', 'mv old.txt new.txt', 'cat /etc/passwd', 'whoami', 'date', 'history', 'man ls', 'clear', 'mkdir docs', 'rm old.txt', 'cp a.txt b.txt', 'echo hello', 'top',
  'create database school;', 'use school;', 'create table users (id int, name text);', "insert into users values (1, 'Ann');", 'select * from users;', 'select name from users;', 'select name from users where id = 1;', 'delete from users where id = 2;', 'drop table users;', 'select count(*) from users;', 'commit;',
  'ping 8.8.8.8', 'ipconfig /all', 'nslookup example.com', 'arp -a', 'subnet mask', 'default gateway', 'dhcp', 'dns', 'ip address', 'mac address', 'tcp', 'udp', 'osi model', 'firewall', 'vpn', 'latency', 'bandwidth', 'router', 'switch', 'hub', 'lan', 'wan', 'packet', 'protocol', 'isp', 'ethernet',
  'git init', 'git status', 'git add .', "git commit -m 'fix bug'", 'git push origin main', 'git pull', 'git branch feature', 'git switch main', 'git log --oneline', 'git diff']);
["print('hello')", 'x = 5', 'type(x)', "len('python')", "int('42')", 'str(42)', "name = input('Name? ')", 'nums = [3, 1, 2]', 'nums.append(4)', "if x > 3: print('big')", 'for i in range(3): print(i)', 'def add(a, b): return a + b', 'python3 script.py', 'interpreter', 'indentation', 'pip install requests'].forEach(w => STUDY_BASICS.add(w));
['cia triad', 'confidentiality', 'integrity', 'availability', 'threat', 'vulnerability', 'risk', 'phishing', 'malware', 'ransomware', 'social engineering', 'least privilege', 'encryption', 'hashing', 'mfa', 'password manager', 'sha256sum file.iso', 'sudo ufw enable', 'sudo apt update && sudo apt upgrade', 'last -a'].forEach(w => STUDY_BASICS.add(w));
for (const [id, d] of Object.entries(STUDY_DECKS)) CATS[id] = { name: d.name, unlock: 1, study: true, blurb: d.blurb, words: d.items.map(i => i.w) };
const STUDY_TOPICS = {
  study_py: [['Basics', 'Basics'], ['Strings', 'Strings'], ['Lists & tuples', 'Lists & tuples'], ['Dicts & sets', 'Dicts & sets'], ['Control flow', 'Control flow'], ['Functions', 'Functions'], ['Files & modules', 'Files & modules'], ['Classes & errors', 'Classes & errors'], ['Terminal', 'Terminal & pip'], ['Concepts', 'Concepts']].map(([w, label]) => [w.toLowerCase().replace(/\W+/g, ''), label, it => it.where === w]),
  study_cyber: [
    ['core', 'Core ideas', /^(cia triad|confidentiality|integrity|availability|threat|vulnerability|risk|attack surface|zero-day|least privilege|defense in depth|social engineering|data breach|gdpr)$/],
    ['attacks', 'Attacks & malware', /^(phishing|spear phishing|vishing|malware|ransomware|trojan|computer worm|botnet|ddos|man-in-the-middle|sql injection|cross-site scripting|csrf|brute force|credential stuffing|keylogger|rootkit|spoofing|insider threat|social engineering)$/],
    ['crypto', 'Cryptography', /^(encryption|hashing|salting|symmetric key|asymmetric key|public key|digital signature|digital certificate|tls|pki|aes|rsa|sha-256)$|^(sha256sum|md5sum|Get-FileHash|openssl|gpg|ssh-keygen)/],
    ['auth', 'Authentication & access', /^(mfa|sso|rbac|kerberos|oauth|passkey|password manager|biometrics|least privilege)$|^(sudo passwd|whoami \/priv|last -a|sudo lastb)/],
    ['netdef', 'Network defence', /^(ips|waf|nac|honeypot|zero trust|network segmentation|next-gen firewall)$|^(sudo ufw|sudo iptables|sudo fail2ban|nmap|tcpdump|sudo ss|netsh)/],
    ['harden', 'Hardening', /^(chmod 700|sudo chmod 600|sudo passwd -l|sudo apt update|sudo ufw|lynis|sudo rkhunter|clamscan|ssh-keygen|patch management|least privilege|defense in depth)/],
    ['ops', 'Monitoring & response', /^(siem|soc|incident response|forensics|audit log|3-2-1 backup|patch management|vulnerability scan|penetration test|red team|blue team|sandbox|cve|cvss|bug bounty|endpoint protection)$|^(sudo tail|last -a|sudo lastb|clamscan|sudo rkhunter|lynis|sudo fail2ban)/],
    ['tools', 'Tools & commands', it => it.pos === 'cmd']],
  study_cisco: [
    ['basics', 'Basics', /^(enable$|configure terminal|hostname|exit$|end$|show version|show running-config|show startup-config|copy running|write memory|reload|erase|do show|terminal length|banner)/],
    ['ifaces', 'Interfaces', /^(interface (?!vlan|port-channel)|ip address|no shutdown|shutdown|description|duplex|speed|clock rate|show ip interface|show interfaces$|show interfaces status$)/],
    ['access', 'Passwords & SSH', /^(enable secret|service password|line |password|login|username|transport input|ip domain-name|crypto|exec-timeout|logging synchronous|ip ssh|show ip ssh)/],
    ['vlans', 'VLANs & trunks', /^(vlan |name |switchport (mode|access|trunk|nonegotiate)|encapsulation|interface vlan|ip default-gateway|show vlan|show interfaces trunk|vtp|show vtp)/],
    ['stp', 'Spanning tree', /^(spanning-tree|show spanning-tree)/],
    ['ether', 'EtherChannel', /^(channel-group|show etherchannel|interface port-channel|port-channel)/],
    ['portsec', 'Port security', /port-security|errdisable|err-disabled/],
    ['dhcp', 'DHCP & snooping', /dhcp|helper-address|^(lease|domain-name|dns-server|default-router|network [\d.]+ 255\.)/],
    ['l2sec', 'Layer 2 security', /snooping|arp inspection|ip verify|storm-control|guard|port-security|nonegotiate|errdisable/],
    ['routing', 'Routing', /^(ip route|router |network [\d.]+ 0\.|router-id|passive-interface|version 2|no auto-summary|show ip route|show ip ospf|show ip protocols|show ip eigrp|ipv6 route)/],
    ['ipv6', 'IPv6', /ipv6/],
    ['natacl', 'NAT & ACLs', /^(ip nat|show ip nat|access-list|ip access-list|permit|deny|ip access-group|show access-lists)/],
    ['fhrp', 'HSRP', /^(standby|show standby)/],
    ['monitor', 'Monitoring', /^(show cdp|show lldp|show ip arp|show mac|ntp|logging host|show logging|snmp|service timestamps|ping|traceroute|show clock|cdp run|lldp run)/]],
  study_linux: [
    ['files', 'Files & folders', /^(ls|pwd|cd|mkdir|touch|cp|mv|rm|ln|find|less|head|tail|which)\b/],
    ['text', 'Text tools', /^(grep|sort|uniq|wc|sed|awk|cut|tr |tee|xargs|echo|cat )/],
    ['perms', 'Users & permissions', /^(chmod|chown|chgrp|umask|id$|groups|whoami|sudo (useradd|passwd|usermod))/],
    ['procs', 'Processes & system', /^(ps|top|kill|pkill|nohup|jobs|df|du|free|uname|uptime|lsblk|sudo mount|sudo umount|systemctl|sudo systemctl|journalctl|crontab|dmesg|date|hostname$)/],
    ['net', 'Networking', /^(ssh|scp|ping|ip |ss |curl|wget|hostname -I|lsof|sudo ufw)/],
    ['pkg', 'Packages & archives', /^(sudo apt|dpkg|sudo dpkg|tar|gzip|gunzip|zip|unzip)/],
    ['shell', 'Shell basics', /^(history|alias|export|man |clear|echo|date|which|cd$|whoami)/]],
  study_sql: [
    ['tables', 'Databases & tables', /^(create database|use |drop database|show |describe|create table|create view|alter table|drop table|truncate)/],
    ['keys', 'Keys & constraints', /primary key|references|unique|not null|default|check \(|auto_increment|create index|foreign/],
    ['dml', 'Insert, update, delete', /^(insert|update|delete)/],
    ['query', 'Selecting & filtering', /^select\b(?!.*\b(count|avg|max|min|sum|round|join|union|group by|having|case|upper|lower|length|concat|now)\b)/],
    ['agg', 'Totals & grouping', /\b(count|avg|max|min|sum|round|group by|having)\b/],
    ['joins', 'Joins & sets', /\bjoin\b|union|\(select/],
    ['funcs', 'Functions', /\b(upper|lower|length|concat|round|case|now)\b/],
    ['trans', 'Transactions & access', /^(begin|commit|rollback|savepoint|grant|revoke)/]],
  study_net: [
    ['tools', 'Tools', it => it.pos === 'cmd'],
    ['addr', 'Addressing', /^(subnet mask|default gateway|ip address|mac address|broadcast|multicast|mtu|ttl|cidr|vlsm|arp|ipv6|loopback|apipa|private ip|default route|port number|dns|dhcp|nat)$/],
    ['proto', 'Protocols', /^(tcp|udp|icmp|https|http|ssh|tftp|ftp|smtp|imap|pop3|snmp|ntp|rdp|syslog|dns|dhcp|three-way handshake|protocol)$/],
    ['switching', 'Routing & switching', /^(ospf|bgp|rip|eigrp|vlan|stp|lacp|nat|router|switch|hub|default route|collision domain|broadcast domain|wan|lan|isp|poe|osi model|ethernet)$/],
    ['perf', 'Performance', /^(latency|bandwidth|jitter|qos|mtu|ttl|load balancer|packet)$/],
    ['sec', 'Security', /^(firewall|vpn|https|ssh|ids|acl|dmz|proxy|wpa3)$/],
    ['wifi', 'Wireless', /^(ssid|wpa3|access point|wi-fi|poe)$/]],
  study_git: [
    ['basics', 'Setup & saving', /^git (init|config|status|add|commit -m|commit -am|rm|mv|clean)|^\.gitignore/],
    ['branch', 'Branches & merging', /^git (branch|checkout|switch|merge|rebase|cherry-pick)/],
    ['remote', 'Remotes', /^git (clone|remote|push|pull|fetch)/],
    ['undo', 'Undo & history', /^git (reset|revert|restore|stash|reflog|log|diff|blame|bisect|commit --amend|tag|show)/]],
  study_ee: [
    ['ohm', 'Ohm & power', /^(V = I|I = V \/ R|R = V \/ I|P = V \* I$|P = I|P = V\^2|W = |G = |R = rho|I = Q|eta|ohms law)/],
    ['series', 'Series & parallel', /^(Rt|1 \/ Rt|Vout = Vin|Iout|Ceq|Leq|sum\(|short circuit|open circuit)/],
    ['laws', 'Laws & theorems', /^(ohms law|kirchhoff|thevenin|norton|superposition|mesh|nodal|Rth|sum\()/],
    ['caps', 'Capacitors & inductors', /^(Q = C|E = 0\.5|i = C|v = L|tau|XC|XL|Vc|Ceq|Leq|capacitor|inductor)/],
    ['ac', 'AC & resonance', /^(f = 1|XC|XL|Z =|fr =|Vrms|P = V \* I \* cos|S =|I = V \/ Z|Q = XL|impedance|reactance|resonance|power factor|rms|ac$|dc$|phase|hertz)/],
    ['semi', 'Electronics', /^(Ic|Ie|Ib|Av|dB|Vout = -|Vout = \(1|Vp|diode|transistor|op amp|led|relay|zener|rectifier|eta)/],
    ['parts', 'Parts & instruments', /^(color code|led|fuse|relay|zener diode|multimeter|oscilloscope|ammeter|voltmeter|diode|transistor|capacitor|inductor|rectifier|ground|op amp)$/]]
};
for (const [id, list] of Object.entries(STUDY_TOPICS)) {
  const d = STUDY_DECKS[id];
  d.topics = list.map(([tid, label, f]) => ({ id: tid, label, words: d.items.filter(i => typeof f === 'function' ? f(i) : f.test(i.w)).map(i => i.w) })).filter(t => t.words.length >= 4);
  CATS[id].topics = d.topics;
}
const STUDY_POS = {}; for (const d of Object.values(STUDY_DECKS)) for (const i of d.items) STUDY_POS[i.w] = i.pos;
const isBaseCmd = w => STUDY_POS[w] === 'cmd' && /^[A-Za-z][A-Za-z-]*( [A-Za-z-]+){0,3};?$/.test(w);
const gradeFor = a => a >= 99 ? 'A+' : a >= 96 ? 'A' : a >= 90 ? 'B' : a >= 80 ? 'C' : a >= 70 ? 'D' : 'F';
function studyPool(deck, sel, base) { let w = studyWords(deck, sel); if (base) { const b = w.filter(isBaseCmd); if (b.length >= 6) w = b; } return w; }
function studyWords(deck, sel) {
  const c = CATS[deck]; if (!sel || !sel.length || !c || !c.topics) return c ? c.words : [];
  const set = new Set(); for (const t of c.topics) if (sel.includes(t.id)) t.words.forEach(w => set.add(w));
  return set.size >= 3 ? [...set] : c.words;
}
const topicMastered = t => t.words.every(w => P.lex[w] && P.lex[w][1] >= 3);
CATS.study_mix = { name: 'Mixed', unlock: 1, study: true, mix: true, blurb: 'A bit of every deck in one session.', words: Object.values(STUDY_DECKS).flatMap(d => d.items.map(i => i.w)) };
CATS.drill = { name: 'Drill', unlock: 2, blurb: 'Words built around the keys you miss most. Play a few runs first so it knows your weak spots.',
  words: [...new Set(['common', 'fantasy', 'nature', 'space', 'code', 'kitchen', 'ocean', 'myth', 'science'].flatMap(k => CATS[k].words))] };
const MODES = {
  waves:  { label: 'Waves',  hint: 'Mobs march on your keep in waves. Every fifth wave brings a boss with a full phrase. Lose all hearts and it is over.', opts: [1, 2], fmt: v => v === 2 ? 'Gauntlet' : 'Classic', optHint: { 1: '', 2: ' Gauntlet: every wave is a squad of bosses with full phrases. Harder, and it pays more glyphs.' } },
  timed:  { label: 'Timed',  hint: 'Slay as many as you can before the clock runs out. Leaks break your combo but cost no hearts.', opts: [30, 60, 120], fmt: v => v + 's' },
  sprint: { label: 'Sprint', hint: 'Defeat a fixed number of mobs as fast as you can. Every leak adds 3 seconds.', opts: [25, 50, 100], fmt: v => v + ' mobs' },
  study:  { label: 'Study', hint: 'Type real commands, formulas and terms from your courses: Cisco IOS, Linux, SQL, networking, Git, electrical engineering, cybersecurity and Python. No hearts, no clock. Long commands are what the Hard and Arcane levels are for. Every command you pop is explained in the Lexicon with where and how to use it.', opts: [10, 20, 40], fmt: v => v + ' commands' },
  zen:    { label: 'Zen',    hint: 'No hearts, no clock, calm pace. Good for warming up. Earns half XP.' }
};
const DIFFS = {
  beginner: { label: 'Beginner', unlock: 1, speed: .7, xp: .6, spawn: 1.3, study: true },
  easy:   { label: 'Easy',   unlock: 1, speed: .8,  xp: .8,  spawn: 1.2 },
  normal: { label: 'Normal', unlock: 1, speed: 1,   xp: 1,   spawn: 1 },
  hard:   { label: 'Hard',   unlock: 3, speed: 1.3, xp: 1.35, spawn: .8 },
  insane: { label: 'Insane', unlock: 12, speed: 1.6, xp: 1.8, spawn: .65 },
  arcane: { label: 'Arcane', unlock: 8, speed: 1, xp: 2, spawn: 1.35, arcane: true }
};
const TYPES = {
  slime:  { color: '#6ee7a8', speed: .95, xp: 1,    r: 20 },
  bat:    { color: '#b79bf5', speed: 1.5, xp: 1.2,  r: 16 },
  goblin: { color: '#f2a65e', speed: 1.1, xp: 1.1,  r: 21 },
  wraith: { color: '#6cc4ff', speed: 1.25, xp: 1.25, r: 22 },
  brute:  { color: '#ff7b7b', speed: .72, xp: 1.3,  r: 30 },
  boss:   { color: '#f6bd45', speed: .5,  xp: 3,    r: 46 }
};
const RANKS = [[1, 'Initiate'], [4, 'Scribe'], [8, 'Keyslinger'], [12, 'Wordsmith'], [16, 'Runecaster'], [22, 'Spellblade'], [30, 'Archivist'], [40, 'Warden'], [50, 'Grand Warden'], [65, 'Archmage'], [80, 'Mythwright'], [95, 'Legend']];
const NOVA_LVL = 6;
const DICT = `cat::n::A small furry domestic animal kept as a pet or for catching mice.
sun::n::The star at the center of our solar system, source of daylight and heat.
run::v::To move on foot at a speed faster than walking.
key::n::A small metal tool for opening a lock; also a button on a keyboard.
map::n/v::A drawn picture of an area showing roads and landmarks. In code, a collection of key-value pairs, or a function that transforms every item in a list.
fog::n::A thick cloud of tiny water droplets near the ground that makes it hard to see.
ice::n::Water frozen into a solid.
owl::n::A night-hunting bird with large eyes and a silent flight.
bay::n::A broad curved inlet of the sea where the land bends inward.
joy::n::A feeling of great happiness.
sky::n::The space above the Earth that you see when you look up.
box::n/v::A container with flat sides; or to put something into one.
car::n::A road vehicle with four wheels and an engine.
dog::n::A domesticated animal descended from wolves, kept as a pet or for work.
fix::v::To repair something or fasten it firmly in place.
hot::adj::Having a high temperature.
lap::n/v::The flat area from waist to knees when seated; also to drink by licking, or one circuit of a track.
net::n::An open mesh of cord or wire used to catch things; also short for the internet.
pen::n::A tool for writing or drawing with ink; also a small enclosure for animals.
tap::n/v::A valve controlling water flow; or to strike lightly.
zip::n/v::To fasten with a zipper, or to move very quickly.
arc::n::A curved line or part of a circle.
ash::n::The grey powder left after something burns; also a tree with pale bark.
bee::n::A flying insect that makes honey and pollinates flowers.
cup::n::A small open container for drinking from.
dew::n::Tiny drops of water that form on cool surfaces overnight.
fan::n::A device that moves air; also an enthusiastic supporter.
gem::n::A precious stone, cut and polished.
hat::n::A covering for the head.
ink::n::A coloured liquid used for writing, drawing or printing.
jar::n::A wide-mouthed glass or clay container with a lid.
kit::n::A set of tools or equipment gathered for a purpose.
log::n::A thick piece of a fallen or cut tree; also a written record of events.
mud::n::Soft, wet earth.
nut::n::A hard-shelled fruit with an edible kernel.
pie::n::A baked dish of pastry filled with fruit or meat.
rug::n::A thick floor covering smaller than a carpet.
sea::n::The large body of salt water covering most of the Earth.
tin::n::A soft silvery metal; also a can made of it.
urn::n::A tall vase, often used to hold ashes or serve hot drinks.
van::n::A covered vehicle for carrying goods or people.
web::n::A net spun by a spider; also the interlinked pages of the internet.
yak::n::A long-haired wild or domestic ox of the high Himalayas.
blue::adj/n::The colour of a clear daytime sky.
cloud::n::A visible mass of water droplets floating in the sky.
dance::n/v::To move rhythmically to music; or a set of such movements.
eagle::n::A large bird of prey with excellent eyesight.
flame::n::The hot glowing gas of a fire.
grain::n::A small hard seed of cereal plants such as wheat; also a tiny particle.
happy::adj::Feeling pleased and content.
ivory::n::The hard white material of elephant tusks; also a creamy white colour.
jolly::adj::Cheerful and lively.
knack::n::A special skill at doing something.
lemon::n::A sour yellow citrus fruit.
magic::n::The power of apparently influencing events by supernatural means.
noble::adj/n::Having high moral qualities; or a person of high rank.
ocean::n::A vast body of salt water covering much of the Earth.
pearl::n::A smooth, round gem formed inside an oyster.
quick::adj::Moving fast or done in a short time.
river::n::A large natural stream of water flowing to the sea.
storm::n::A violent disturbance of weather with strong wind, rain or snow.
tiger::n::A large striped wild cat of Asia.
unity::n::The state of being joined together as one.
vivid::adj::Strikingly bright or intensely clear.
whale::n::A very large sea mammal that breathes air.
amber::n::Fossilised tree resin, golden-orange in colour.
brave::adj::Ready to face danger or pain without fear.
charm::n/v::The power of pleasing or attracting others; or a small lucky object.
drift::v/n::To be carried slowly along by water or air; or a gradual movement.
ember::n::A small glowing piece of coal or wood in a dying fire.
frost::n::A thin layer of ice crystals formed on surfaces in freezing weather.
glide::v::To move smoothly and effortlessly.
haste::n::Excessive speed or urgency.
input::n/v::What is put into a system; or to enter data into a computer.
jewel::n::A precious stone or an ornament set with such stones.
bridge::n::A structure carrying a road or path across a river or gap.
candle::n::A stick of wax with a wick that burns to give light.
dragon::n::A giant, winged, fire-breathing reptile of legend.
forest::n::A large area covered thickly with trees.
garden::n::A piece of ground where flowers, vegetables or lawn are grown.
harbor::n::A sheltered stretch of water where ships can anchor safely.
island::n::A piece of land completely surrounded by water.
jungle::n::A dense tropical forest with thick undergrowth.
kitten::n::A young cat.
ladder::n::Two long rails joined by rungs, used for climbing.
marble::n::A hard crystalline stone used in sculpture; also a small glass ball for games.
nectar::n::The sweet liquid made by flowers that bees collect.
orange::n/adj::A round citrus fruit; or the colour between red and yellow.
pocket::n::A small bag sewn into clothing for carrying small items.
quartz::n::A hard, common mineral made of silica, often clear or pale.
rocket::n::A tube-shaped vehicle propelled by burning fuel, used to reach space.
silver::n::A shiny grey-white precious metal.
timber::n::Wood prepared for building or carpentry.
valley::n::A low area between hills or mountains, often with a river.
window::n::An opening in a wall fitted with glass to let in light.
yellow::adj/n::The colour of ripe lemons or butter.
zephyr::n::A soft, gentle breeze.
anchor::n::A heavy object lowered to keep a ship from drifting.
beacon::n::A fire or light set up as a signal or warning.
canyon::n::A deep gorge with steep sides, usually cut by a river.
desert::n::A dry region with little rain and sparse plants.
engine::n::A machine that turns energy into motion.
falcon::n::A fast bird of prey with long pointed wings.
golden::adj::Made of gold or having its colour.
hammer::n::A tool with a heavy head for driving nails or breaking things.
insect::n::A small six-legged creature such as a beetle or ant.
jacket::n::A short coat reaching about the waist or hips.
kernel::n::The softer edible part inside a nut or seed; also the core of an operating system.
lantern::n::A portable lamp with a protective case around the flame.
monster::n::An imaginary frightening creature, or anything very large.
network::n::A group of interconnected things, such as computers or people.
orchard::n::A piece of land planted with fruit trees.
pioneer::n::A person who is among the first to explore or settle somewhere new.
quantum::n::The smallest discrete amount of something in physics.
ribbon::n::A narrow strip of fabric used for tying or decoration.
shadow::n::A dark shape made when something blocks light.
thunder::n::The loud rumbling sound that follows lightning.
uniform::n/adj::Special clothing worn by a group; or the same throughout.
velvet::n::A soft fabric with a thick, smooth pile on one side.
whisper::n/v::To speak very softly using the breath rather than the voice.
adventure::n::An unusual, exciting and sometimes risky experience.
brilliant::adj::Exceptionally bright or very clever.
challenge::n/v::A task that tests ability; or to invite someone to compete.
discovery::n::The act of finding something for the first time.
everything::n::All things; every part of something.
fortunate::adj::Favoured by good luck.
guardian::n::A person or thing that protects or watches over.
highlight::n/v::The best part of an event; or to draw special attention to something.
imagination::n::The ability to form pictures or ideas in the mind.
keyboard::n::A panel of keys used to type or play music.
lightning::n::A flash of light in the sky caused by electricity between clouds.
mysterious::adj::Difficult to explain or understand.
notebook::n::A book of blank pages for writing notes.
overcome::v::To succeed in dealing with a problem or defeating an opponent.
persistent::adj::Continuing firmly despite difficulty.
remember::v::To bring back a past event or fact into the mind.
skyscraper::n::A very tall building of many storeys.
telephone::n::A device for speaking to someone far away.
wonderful::adj::Inspiring delight or admiration.
imp::n::A small mischievous demon or sprite.
orc::n::A brutish, warlike humanoid creature of fantasy stories.
elf::n::A slender, long-lived magical being of folklore, often skilled with a bow.
ogre::n::A large, cruel man-eating giant in fairy tales.
lich::n::An undead sorcerer who keeps its soul in a hidden object.
troll::n::A giant or dwarf in Norse folklore, often living under bridges.
golem::n::A figure of clay or stone brought to life by magic, from Jewish folklore.
harpy::n::A mythical creature with a woman's face and a bird's body.
wraith::n::A ghost or ghostlike image of a person, often seen just before death.
ghoul::n::A spirit in folklore that robs graves and feeds on corpses.
goblin::n::A small, mischievous and often greedy creature of folklore.
wyvern::n::A winged dragon with two legs and a barbed tail.
banshee::n::A spirit in Irish folklore whose wailing warns of a coming death.
sprite::n::A small elf-like or fairy creature.
pixie::n::A tiny fairy with pointed ears and a mischievous nature.
kobold::n::A small goblin-like spirit of German folklore that haunts mines and houses.
gnoll::n::A hyena-headed humanoid from fantasy role-playing games.
hydra::n::A many-headed serpent from Greek myth whose heads regrow when cut off.
phoenix::n::A mythical bird that burns itself and is reborn from the ashes.
griffin::n::A legendary creature with the body of a lion and the head and wings of an eagle.
basilisk::n::A legendary serpent said to kill with its gaze or breath.
minotaur::n::A Greek monster with a bull's head and a man's body, kept in a labyrinth.
centaur::n::A Greek mythical creature with a human upper body and a horse's body.
vampire::n::A corpse that rises at night to drink the blood of the living.
werewolf::n::A person who transforms into a wolf, especially at full moon.
chimera::n::A fire-breathing monster of Greek myth made of lion, goat and snake; also an unrealistic dream.
leviathan::n::A huge sea monster from the Bible; anything enormous.
behemoth::n::A huge and powerful creature, or something of enormous size.
gargoyle::n::A carved stone figure with a grotesque face, often used as a rainspout on buildings.
succubus::n::A female demon said to visit sleeping men.
warlock::n::A man who practises witchcraft; a sorcerer.
paladin::n::A holy knight; a champion of a noble cause.
ranger::n::A warden of forests; in fantasy, a woodland scout skilled in archery.
druid::n::A priest of ancient Celtic religion; in fantasy, a nature magician.
cleric::n::A member of the clergy; in fantasy, a healer who serves a god.
rogue::n::A dishonest or unprincipled person; in fantasy, a stealthy thief.
sorcerer::n::A person who uses magic powers, often from inborn talent.
wizard::n::A man skilled in magic; a person of great skill.
dungeon::n::A dark underground prison cell, or a labyrinth of monsters in games.
sword::n::A weapon with a long metal blade and a hilt.
shield::n::A broad piece of armour carried to ward off blows.
dagger::n::A short pointed knife used as a weapon.
amulet::n::A small object worn to protect against evil or bring luck.
grimoire::n::A book of magic spells and instructions for summoning spirits.
cauldron::n::A large metal pot for boiling over an open fire.
rune::n::A letter of an ancient Germanic alphabet, thought to carry magical power.
spell::n/v::A form of words with magical power; or to write letters in order.
curse::n/v::A wish that evil will fall on someone; or to use offensive words.
relic::n::A surviving object from the past, often holy or precious.
throne::n::The ceremonial chair of a king, queen or other ruler.
crown::n::A circular headpiece worn by a monarch.
dwarf::n::A small, stout, bearded folk of legend skilled at mining and smithing.
giant::n::An imaginary human of enormous size.
siren::n::A sea creature of Greek myth whose singing lured sailors to their deaths; also a warning alarm.
kraken::n::A legendary giant sea monster said to drag ships under.
specter::n::A ghost, or something that causes fear of future troubles.
revenant::n::A person who returns from the dead.
necromancer::n::A sorcerer who communicates with or raises the dead.
enchantress::n::A woman who uses magic spells; a woman of great charm.
alchemist::n::A medieval scientist who tried to turn metals into gold.
shapeshifter::n::A being able to change its form at will.
dragonlord::n::In fantasy, a ruler who commands or rides dragons.
stormcaller::n::In fantasy, a mage who summons lightning and tempests.
moonblade::n::In fantasy, a sword said to be forged with moonlight.
ironclad::adj/n::Covered in iron armour; or a 19th-century armoured warship.
fireball::n::A ball of flame; in fantasy, a classic explosive spell.
frostbite::n::Injury to skin and tissue caused by extreme cold.
shadowfang::n::In fantasy, a venomous fang or blade of darkness.
oak::n::A large hardwood tree that bears acorns.
elm::n::A tall deciduous tree with serrated leaves.
fern::n::A feathery-leaved plant that reproduces by spores instead of flowers.
moss::n::A small soft green plant that grows in damp, shady places.
vine::n::A climbing plant with a long, thin stem, such as the grape.
reed::n::A tall slender grass growing in wet ground.
fir::n::An evergreen cone-bearing tree with flat needles.
bog::n::An area of soft, wet, spongy ground.
sap::n::The fluid carrying water and nutrients through a plant.
bud::n::A small swelling on a plant that develops into a leaf or flower.
lake::n::A large body of water surrounded by land.
pond::n::A small area of still water.
brook::n::A small stream.
creek::n::A narrow stream or inlet.
meadow::n::A field of grass and wildflowers.
glacier::n::A slow-moving river of ice formed from compressed snow.
volcano::n::A mountain with an opening through which lava and gas erupt.
tundra::n::A treeless Arctic plain with frozen subsoil.
savanna::n::A grassy plain with scattered trees in a warm region.
prairie::n::A large open area of grassland, especially in North America.
thicket::n::A dense group of bushes or trees.
orchid::n::A plant with showy, often unusually shaped flowers.
lotus::n::A water lily with large floating leaves, sacred in Asian traditions.
daisy::n::A small wild flower with white petals and a yellow centre.
tulip::n::A spring bulb plant with a cup-shaped flower.
willow::n::A tree with slender, drooping branches that grows near water.
cedar::n::An evergreen conifer with fragrant reddish wood.
birch::n::A slender tree with thin, peeling, often white bark.
maple::n::A tree with lobed leaves that yields sugary sap for syrup.
aspen::n::A poplar tree whose leaves tremble in the slightest breeze.
cypress::n::A dark evergreen tree with scale-like leaves.
sequoia::n::A giant evergreen conifer of California, the tallest tree on Earth.
sparrow::n::A small brownish songbird.
heron::n::A long-legged wading bird that hunts fish.
otter::n::A playful river mammal with webbed feet and a long body.
badger::n::A burrowing nocturnal mammal with a black-and-white striped face.
beaver::n::A large rodent that builds dams across streams.
coyote::n::A wild dog of North America, known for its howl.
jaguar::n::A large spotted cat of the Americas.
panther::n::A black leopard or jaguar; a large wild cat.
gazelle::n::A small, swift, graceful antelope of Africa and Asia.
antelope::n::A swift, graceful, hoofed grazing animal with horns.
buffalo::n::A large wild ox, or the American bison.
dolphin::n::An intelligent, playful sea mammal with a beaked snout.
penguin::n::A flightless black-and-white seabird of the Southern Hemisphere.
pelican::n::A large water bird with a pouch under its bill for scooping fish.
raccoon::n::A grey North American mammal with a ringed tail and a black face mask.
squirrel::n::A tree-dwelling rodent with a bushy tail.
mountain::n::A very high natural elevation of land.
waterfall::n::A place where a river drops over a cliff.
rainforest::n::A dense forest in a region with very heavy rainfall.
woodland::n::Land covered with trees.
wetland::n::Land saturated with water, such as a marsh or swamp.
hillside::n::The sloping side of a hill.
seashore::n::The land along the edge of the sea.
blossom::n/v::A flower or mass of flowers on a tree; or to burst into flower.
evergreen::n/adj::A plant that keeps its leaves all year.
dandelion::n::A weed with a yellow flower that turns into a ball of fluffy seeds.
hummingbird::n::A tiny bird that hovers while sipping nectar with rapid wingbeats.
thunderstorm::n::A storm with thunder, lightning and heavy rain.
moon::n::A natural satellite orbiting a planet; Earth's moon.
mars::n::The fourth planet from the sun, known as the Red Planet.
star::n::A huge ball of burning gas that gives off light, like the sun.
void::n/adj::A completely empty space; or lacking something. In code, a type meaning no value is returned.
orbit::n/v::The curved path of an object around a star or planet.
comet::n::An icy body that grows a glowing tail as it nears the sun.
nova::n::A star that suddenly flares up in brightness, then fades.
quasar::n::An extremely bright, distant galaxy core powered by a black hole.
pulsar::n::A spinning neutron star that emits regular pulses of radio waves.
nebula::n::A vast cloud of gas and dust in space.
galaxy::n::A huge system of stars, gas and dust held together by gravity.
meteor::n::A streak of light seen when a space rock burns up in the atmosphere.
planet::n::A large body that orbits a star.
saturn::n::The sixth planet from the sun, famous for its rings.
jupiter::n::The largest planet in the solar system.
neptune::n::The eighth planet from the sun, a cold blue giant.
uranus::n::The seventh planet from the sun, tilted on its side.
mercury::n::The planet closest to the sun; also a liquid silvery metal.
venus::n::The second planet from the sun, wrapped in thick clouds.
pluto::n::A dwarf planet in the outer solar system.
cosmos::n::The universe seen as an ordered, harmonious whole.
eclipse::n::When one heavenly body blocks the light from another.
gravity::n::The force that pulls objects toward each other, such as toward the Earth.
photon::n::A particle or packet of light energy.
plasma::n::A hot, electrically charged gas, the fourth state of matter.
shuttle::n::A vehicle that travels back and forth; also a reusable spacecraft.
station::n::A place where vehicles stop; also an orbiting laboratory.
lander::n::A spacecraft designed to touch down on a planet or moon.
probe::n/v::An unmanned craft sent to explore space; or to investigate closely.
asteroid::n::A small rocky body orbiting the sun, mostly between Mars and Jupiter.
supernova::n::The explosion of a massive star at the end of its life.
wormhole::n::A theoretical tunnel linking distant points in space-time.
blackhole::n::A region of space with gravity so strong that not even light escapes.
spacewalk::n::An excursion by an astronaut outside a spacecraft.
satellite::n::An object that orbits a larger one, natural or man-made.
telescope::n::An instrument that makes distant objects look nearer.
starship::n::A fictional spacecraft that travels between stars.
lightyear::n::The distance light travels in one year, about 9.5 trillion kilometres.
solstice::n::The day with the longest or shortest period of daylight in the year.
equinox::n::The time when day and night are of equal length.
aphelion::n::The point in an orbit farthest from the sun.
zenith::n::The point in the sky directly overhead; the highest point.
cluster::n::A group of things close together, such as stars.
binary::adj/n::Made of two parts; a pair of stars orbiting each other; or the base-2 number system of 0s and 1s that computers use.
corona::n::The faint outer atmosphere of the sun, visible during an eclipse.
sunspot::n::A cooler, darker patch on the surface of the sun.
launchpad::n::The platform from which a rocket takes off.
booster::n::A rocket that gives extra thrust at liftoff.
payload::n::The cargo a rocket or craft carries.
capsule::n::The small crew compartment of a spacecraft; or a tiny container.
airlock::n::A sealed chamber that allows passage between areas of different pressure.
astronaut::n::A person trained to travel in space.
cosmonaut::n::A Russian astronaut.
spacesuit::n::A protective suit worn by astronauts in space.
observatory::n::A building with telescopes for studying the sky.
constellation::n::A pattern of stars named after a figure, such as Orion.
exoplanet::n::A planet that orbits a star other than the sun.
var::kw::A keyword for declaring a variable in some languages.
let::kw::A keyword that declares a variable with block scope.
int::kw::Short for integer: a whole number data type.
str::kw::Short for string: a sequence of text characters.
set::kw::A collection of unique values; or to assign a value.
for::kw::A loop that repeats code a set number of times.
if::kw::A conditional that runs code only when something is true.
else::kw::The branch that runs when an if condition is false.
true::kw::The boolean value meaning yes.
false::kw::The boolean value meaning no.
null::kw::A value meaning "nothing" or "no object".
char::kw::A data type holding a single character.
bool::kw::Short for boolean: a true-or-false data type.
enum::kw::A type made of a fixed set of named constants.
loop::kw::A block of code that repeats.
break::kw::A statement that exits a loop immediately.
return::kw::A statement that sends a value back from a function.
import::kw::To bring code from another module into the current file.
export::kw::To make code available for other modules to import.
async::kw::Marks a function that works with operations that finish later.
await::kw::Pauses until an asynchronous operation has finished.
yield::kw::Hands back a value from a generator and pauses it.
array::kw::An ordered list of items accessed by position.
string::kw::A sequence of characters, used for text.
number::kw::A data type for numeric values.
object::kw::A collection of named values and behaviours.
struct::kw::A data type grouping several named fields together.
module::kw::A self-contained file or unit of code that can be reused.
package::kw::A bundle of code distributed for others to install and use.
compile::kw::To translate source code into a form a computer can run.
debug::kw::To find and remove errors from a program.
deploy::kw::To release software so that people can use it.
commit::kw::To save a snapshot of changes to version control.
branch::kw::A separate line of development in version control.
merge::kw::To combine changes from two branches into one.
rebase::kw::To replay commits on top of another base commit.
docker::kw::A tool that packages software into lightweight containers.
socket::kw::An endpoint for sending and receiving data over a network.
thread::kw::A sequence of instructions that can run alongside others.
mutex::kw::A lock that lets only one thread use a resource at a time.
lambda::kw::A small anonymous function written inline.
closure::kw::A function that remembers variables from where it was created.
iterator::kw::An object that steps through items in a collection one by one.
callback::kw::A function passed to another function to be called later.
promise::kw::An object representing a result that will arrive in the future.
pointer::kw::A variable that stores the memory address of another value.
stack::kw::A last-in, first-out collection; also the memory used for function calls.
queue::kw::A first-in, first-out collection of items.
heap::kw::A region of memory for dynamic allocation; or a tree-based priority structure.
hash::kw::A fixed-size value computed from data; also a lookup table.
tree::kw::A hierarchical data structure with a root and branches.
graph::kw::A set of nodes joined by edges.
compiler::kw::A program that translates source code into machine code.
algorithm::kw::A step-by-step procedure for solving a problem.
recursion::kw::When a function calls itself to solve smaller versions of a problem.
interface::kw::A contract describing what an object can do, without saying how.
function::kw::A reusable block of code that performs a task.
constant::kw::A named value that cannot be changed after it is set.
boolean::kw::A data type with only two values: true and false.
variable::kw::A named place for storing a value that may change.
database::kw::An organised collection of stored data.
endpoint::kw::A URL where an API receives requests.
framework::kw::A ready-made structure of code to build applications on.
middleware::kw::Software that sits between a request and the final handler.
repository::kw::A place where project code and its history are stored.
container::kw::A packaged, isolated environment for running software.
refactor::kw::To restructure code without changing what it does.
semaphore::kw::A counter that controls how many threads may use a resource.
polymorphism::kw::The ability of different objects to respond to the same call in their own way.
0xff::sym::The number 255 written in hexadecimal.
i+=1::sym::Code that adds 1 to the variable i.
a!=b::sym::A comparison that is true when a and b differ.
x==y::sym::A comparison that is true when x equals y.
fn(x)::sym::A call to a function named fn with the argument x.
[0,1]::sym::A list holding the numbers 0 and 1; or the interval from 0 to 1.
{key}::sym::A placeholder, or object notation holding a key.
#1st::sym::A hashtag-style label for something ranked first.
50%off::sym::A common sale tag: half price.
a_b_c::sym::A snake_case style name with underscores between words.
e=mc^2::sym::Einstein's equation: energy equals mass times the speed of light squared.
3.14159::sym::The value of pi to five decimal places.
no-op::sym::Short for "no operation": an instruction that does nothing.
foo.bar::sym::Dot notation reading the property bar of foo.
x->y::sym::An arrow meaning x maps to y, or points to y.
i<=n::sym::A comparison true when i is less than or equal to n.
$HOME::sym::An environment variable holding your home directory path.
~/dev::sym::A folder named dev inside your home directory.
@root::sym::A mention of the all-powerful administrator account.
r00t::sym::Leetspeak for root, the administrator account.
h4x0r::sym::Leetspeak for hacker.
l33t::sym::Leetspeak for elite, a skilled hacker.
c0d3::sym::Leetspeak for code.
b1t5::sym::Leetspeak for bits.
0b101::sym::The binary number 101, which is 5.
1e-9::sym::Scientific notation for one billionth.
<div>::sym::An HTML tag that makes a block-level container.
a/b/c::sym::A path with folders a, b and c; or divisions in a row.
7*8=56::sym::A multiplication fact: seven times eight is fifty-six.
(a|b)::sym::A pattern meaning either a or b.
?id=7::sym::A URL query string asking for the item with id 7.
p@ss!::sym::A pseudo-password; short, weak, and best avoided.
sudo!::sym::A command that runs another command with administrator rights.
ls-la::sym::A shell command listing all files in long format.
cd..::sym::A shell command that moves up one directory.
=>fn::sym::An arrow that introduces a function body.
x||y::sym::Logical OR: true if x or y is true.
a&&b::sym::Logical AND: true only if both a and b are true.
bread::n::A baked food made from flour, water and yeast.
butter::n::A soft yellow fat made by churning cream.
cheese::n::A food made from pressed milk curds, aged or fresh.
honey::n::A sweet golden syrup made by bees from flower nectar.
pepper::n::A hot, sharp spice made from dried berries; also a vegetable.
ginger::n::A spicy, fragrant root used in cooking and drinks.
garlic::n::A pungent bulb whose cloves flavor many dishes.
onion::n::A round bulb vegetable with a sharp smell and taste.
skillet::n::A heavy frying pan with a long handle.
ladle::n::A deep spoon with a long handle for serving soup.
whisk::n/v::A tool of looped wires for beating eggs or cream. As a verb, to beat quickly.
spatula::n::A flat tool for turning or spreading food.
colander::n::A bowl with holes used to drain water from food.
cleaver::n::A broad, heavy knife for chopping through meat and bone.
ramekin::n::A small baking dish for a single serving.
saucepan::n::A deep cooking pot with a long handle.
simmer::v::To cook gently in liquid just below boiling.
braise::v::To brown food, then cook it slowly in a little liquid.
blanch::v::To boil briefly, then cool quickly in cold water.
knead::v::To press and fold dough with your hands until it is smooth.
zest::n::The thin colored outer skin of citrus fruit, used for flavor.
marinade::n::A seasoned liquid in which food is soaked before cooking.
broth::n::A thin soup made by simmering meat or vegetables in water.
risotto::n::An Italian dish of rice cooked slowly in broth.
noodle::n::A long, thin strip of dough boiled in water or soup.
dumpling::n::A small ball or pocket of dough, boiled, steamed or fried.
pancake::n::A flat, round cake of batter fried on a griddle.
waffle::n::A crisp batter cake cooked in a grid-patterned iron.
biscuit::n::A small baked bread or, in British use, a cookie.
pretzel::n::A knot-shaped baked snack, usually salted.
croissant::n::A flaky, buttery crescent-shaped pastry.
baguette::n::A long, thin loaf of French bread.
sourdough::n::Bread leavened with a fermented starter, giving a tangy taste.
oatmeal::n::A porridge made from ground or rolled oats.
pudding::n::A soft, sweet dessert, often made with milk and eggs.
custard::n::A sweet sauce or dessert thickened with eggs.
caramel::n::Sugar melted until golden and sticky.
truffle::n::A rare, strongly scented underground fungus; also a rich chocolate sweet.
cinnamon::n::A sweet brown spice made from tree bark.
saffron::n::An expensive golden spice from crocus flowers.
paprika::n::A red spice ground from dried sweet peppers.
oregano::n::A herb with a warm, slightly bitter flavor.
basil::n::A fragrant green herb used in Italian cooking.
thyme::n::A small-leaved herb used to season meat and stews.
fennel::n::A plant with a licorice-flavored bulb and seeds.
mustard::n::A sharp yellow paste or seed used as a condiment.
vinegar::n::A sour liquid made by fermenting wine or grain, used in dressings.
tofu::n::A soft food made by pressing curdled soy milk.
hummus::n::A dip made of mashed chickpeas, tahini and lemon.
pesto::n::A green sauce of basil, nuts, cheese and oil.
curry::n::A dish of meat or vegetables cooked in a spiced sauce.
reef::n::A ridge of rock or coral near the sea's surface.
coral::n::A hard skeleton built by tiny sea animals, forming reefs.
tide::n::The regular rise and fall of the sea caused by the moon's pull.
kelp::n::A large brown seaweed that grows in underwater forests.
squid::n::A sea creature with a long body and ten arms.
shark::n::A large, fierce fish with sharp teeth and a skeleton of cartilage.
manta::n::A huge, flat ray that glides through warm seas.
urchin::n::A small, spiny sea animal with a round shell.
barnacle::n::A small shellfish that clings to rocks and ship hulls.
clam::n::A shellfish with two hinged shells that lives in sand or mud.
oyster::n::A shellfish that can produce pearls.
lobster::n::A large sea creature with claws and a hard shell.
shrimp::n::A small, swimming shellfish with a curved body.
seahorse::n::A tiny fish with a horse-shaped head; the male carries the eggs.
jellyfish::n::A soft, see-through sea animal that stings with its tentacles.
octopus::n::A sea animal with eight arms and no bones.
narwhal::n::An Arctic whale whose male has one long spiral tusk.
walrus::n::A large Arctic sea mammal with tusks and whiskers.
orca::n::A black-and-white toothed whale, also called a killer whale.
trawler::n::A boat that fishes by dragging a large net.
schooner::n::A sailing ship with two or more masts and fore-and-aft sails.
galleon::n::A large sailing ship used by Spain from the 1500s.
frigate::n::A fast, medium-sized warship.
keel::n::The long beam along the bottom of a ship that keeps it steady.
rudder::n::A flat blade at the back of a boat used to steer it.
mast::n::A tall pole on a ship that holds up the sails.
helm::n::The wheel or tiller used to steer a ship.
stern::n::The back end of a ship.
deck::n::The floor of a ship, open to the sky.
starboard::n::The right-hand side of a ship when facing the front.
compass::n::A tool with a magnetic needle that points north.
lighthouse::n::A tower with a bright light to guide ships.
buoy::n::A floating marker anchored in water to warn or guide ships.
trench::n::A long, deep valley in the ocean floor.
abyss::n::A bottomless pit; the deepest, darkest part of the ocean.
lagoon::n::A shallow body of water cut off from the sea by a reef or sandbar.
atoll::n::A ring-shaped coral island surrounding a lagoon.
shoal::n::A shallow place in the water; also a large group of fish.
brine::n::Very salty water.
plankton::n::Tiny living things that drift in the sea and feed many animals.
mariner::n::A sailor.
castaway::n::A person stranded on a remote shore after a shipwreck.
voyage::n::A long journey, especially by sea.
zeus::n::In Greek myth, king of the gods and ruler of the sky.
hera::n::In Greek myth, queen of the gods and goddess of marriage.
athena::n::In Greek myth, goddess of wisdom and strategy.
apollo::n::In Greek myth, god of the sun, music and prophecy.
poseidon::n::In Greek myth, god of the sea and earthquakes.
hades::n::In Greek myth, god of the dead; also the underworld itself.
ares::n::In Greek myth, god of war.
thor::n::In Norse myth, god of thunder who wields a hammer.
odin::n::In Norse myth, the one-eyed chief of the gods.
loki::n::In Norse myth, a clever trickster god.
freya::n::In Norse myth, goddess of love and war.
anubis::n::In Egyptian myth, the jackal-headed god of the dead.
osiris::n::In Egyptian myth, god of the afterlife and rebirth.
titan::n::In Greek myth, one of the giant gods who ruled before Zeus; any huge, powerful being.
cyclops::n::A one-eyed giant from Greek myth.
medusa::n::A Greek monster with snakes for hair whose gaze turned people to stone.
pegasus::n::A winged horse from Greek myth.
sphinx::n::A creature with a lion's body and a human head that poses riddles.
cerberus::n::The three-headed dog that guards the Greek underworld.
nymph::n::A young nature spirit in Greek myth, living in trees, rivers or hills.
satyr::n::A woodland creature in Greek myth, part man and part goat.
oracle::n::A priest or place through which gods were thought to speak; a source of wise advice.
olympus::n::The mountain where the Greek gods were said to live.
valhalla::n::In Norse myth, the great hall where heroes slain in battle feast.
asgard::n::In Norse myth, the home of the gods.
ragnarok::n::In Norse myth, the final battle that ends the world.
labyrinth::n::A complicated maze of paths, such as the one holding the Minotaur.
ambrosia::n::The food of the gods, said to give immortality.
elysium::n::In Greek myth, the paradise where heroes go after death.
styx::n::The river that separates the living world from the dead in Greek myth.
odyssey::n::A long, adventurous journey, named for Odysseus's voyage home.
trident::n::A three-pronged spear, carried by Poseidon.
thunderbolt::n::A flash of lightning with a crash of thunder; Zeus's weapon.
gorgon::n::One of three snake-haired sisters in Greek myth, including Medusa.
fenrir::n::In Norse myth, a monstrous wolf destined to kill Odin.
yggdrasil::n::In Norse myth, the giant tree that holds up the nine worlds.
mjolnir::n::The magic hammer of the thunder god Thor.
bifrost::n::In Norse myth, the rainbow bridge between Asgard and the human world.
valkyrie::n::In Norse myth, a warrior maiden who chooses who dies in battle.
pantheon::n::All the gods of a people; also a temple built to honor them.
demigod::n::A being who is part god and part human.
immortal::adj/n::Living forever; never dying.
prophecy::n::A prediction of what will happen in the future.
hubris::n::Excessive pride that leads to a downfall.
nemesis::n::A long-time rival or an enemy who cannot be beaten; in Greek myth, the goddess of vengeance.
pandora::n::In Greek myth, the first woman, who opened a jar that released all troubles.
icarus::n::In Greek myth, a boy whose wax wings melted when he flew too near the sun.
achilles::n::A Greek hero of the Trojan War who was vulnerable only in his heel.
odysseus::n::The cunning Greek king who took ten years to return home after Troy.
perseus::n::A Greek hero who killed Medusa.
hercules::n::A Greek hero famed for his great strength and twelve labors.
theseus::n::A Greek hero who killed the Minotaur in the labyrinth.
orpheus::n::A musician in Greek myth whose songs could charm animals and stones.
atom::n::The smallest unit of an element, made of protons, neutrons and electrons.
ion::n::An atom or molecule that has gained or lost electrons and so carries a charge.
electron::n::A tiny particle with a negative charge that orbits an atom's nucleus.
proton::n::A particle with a positive charge found in an atom's nucleus.
neutron::n::A particle with no charge found in an atom's nucleus.
molecule::n::Two or more atoms bonded together.
element::n::A pure substance made of only one kind of atom.
isotope::n::A form of an element with a different number of neutrons.
enzyme::n::A protein that speeds up a chemical reaction in living things.
protein::n::A large molecule made of amino acids that builds and repairs the body.
cell::n::The smallest living unit of an organism.
gene::n::A unit of heredity that carries instructions for a trait.
genome::n::The complete set of an organism's genes.
neuron::n::A nerve cell that carries signals through the body.
organism::n::Any living thing.
bacteria::n::Microscopic single-celled living things, some helpful and some harmful.
virus::n::A tiny agent that can only reproduce inside living cells.
fossil::n::The preserved remains or imprint of an ancient living thing.
mineral::n::A natural, non-living solid with a set chemical makeup.
magma::n::Hot melted rock beneath the Earth's surface.
velocity::n::Speed in a given direction.
momentum::n::A moving object's mass multiplied by its velocity.
friction::n::The force that resists sliding between two touching surfaces.
inertia::n::The tendency of an object to keep doing what it is doing unless a force acts on it.
vector::n::A quantity that has both size and direction.
entropy::n::A measure of disorder; it tends to increase over time.
catalyst::n::A substance that speeds up a reaction without being used up; anything that causes change.
reaction::n::A process in which substances change into different substances.
acid::n::A sour substance that turns litmus paper red.
alkali::n::A substance that neutralizes acids, also called a base.
solvent::n::A liquid that dissolves other substances.
polymer::n::A large molecule made of many repeated units, such as plastic.
hypothesis::n::A proposed explanation that can be tested.
theory::n::A well-supported explanation of how part of the natural world works.
experiment::n/v::A test carried out to discover or prove something.
microscope::n::An instrument that magnifies tiny things.
laboratory::n::A room or building equipped for scientific work.
spectrum::n::A range of colors or wavelengths, such as in a rainbow.
wavelength::n::The distance between two peaks of a wave.
frequency::n::How often something repeats in a set time.
voltage::n::The push that drives electric charge, measured in volts.
magnet::n::An object that attracts iron and creates a magnetic field.
circuit::n::A closed path along which electric current flows.
resistor::n::A part that limits the flow of electric current.
battery::n::A device that stores chemical energy and supplies electricity.
hydrogen::n::The lightest element, a colorless gas, found in water.
oxygen::n::A gas in the air that animals need to breathe.
carbon::n::The element at the heart of all known life, found in coal and diamonds.
helium::n::A light, non-flammable gas used in balloons.
sodium::n::A soft, silvery metal that is part of table salt.
calcium::n::A metal element that builds bones and teeth.
nitrogen::n::A gas that makes up most of the air.
osmosis::n::The movement of water through a membrane from a weaker to a stronger solution.
photosynthesis::n::The way plants use sunlight to turn water and carbon dioxide into food.
evolution::n::The gradual change of living things over many generations.
mutation::n::A change in a gene.
ecosystem::n::A community of living things and their surroundings.
equilibrium::n::A state of balance.
#ARCANE
sesquipedalian::adj::Given to using long words; also a very long word itself.
petrichor::n::The pleasant smell of rain falling on dry ground.
defenestrate::v::To throw someone or something out of a window.
defenestration::n::The act of throwing someone out of a window.
quixotic::adj::Extremely idealistic and impractical.
ephemeral::adj::Lasting only a very short time.
serendipity::n::The happy accident of finding something good without looking for it.
onomatopoeia::n::A word that imitates the sound it names, like buzz.
pulchritude::n::Physical beauty.
obfuscate::v::To make something unclear or hard to understand.
perspicacious::adj::Having a ready insight into things; shrewd.
mellifluous::adj::Sweet and smooth to hear.
ineffable::adj::Too great or extreme to be expressed in words.
labyrinthine::adj::Like a maze; irregular and twisting.
ubiquitous::adj::Present or found everywhere.
sycophant::n::A person who flatters the powerful to gain favour.
loquacious::adj::Tending to talk a great deal.
juxtaposition::n::Placing two things side by side to contrast them.
juxtapose::v::To place side by side for contrasting effect.
magnanimous::adj::Generous and forgiving, especially toward a rival.
surreptitious::adj::Done secretly to avoid being noticed.
cacophony::n::A harsh, jarring mixture of sounds.
effervescent::adj::Bubbling; or vivacious and enthusiastic.
bamboozle::v::To trick or confuse someone.
kerfuffle::n::A commotion or fuss.
flabbergasted::adj::Greatly surprised; astonished.
gobbledygook::n::Language that is meaningless or hard to understand.
discombobulate::v::To confuse or disconcert someone.
rigmarole::n::A long, complicated and annoying procedure.
skullduggery::n::Underhand or dishonest behaviour.
lackadaisical::adj::Lacking enthusiasm and effort.
hullabaloo::n::A great noisy fuss.
snickersnee::n::A large knife; also an old word for fighting with knives.
bumbershoot::n::A humorous word for an umbrella.
cattywampus::adj::Askew or crooked; positioned diagonally.
lollygag::v::To waste time dawdling.
widdershins::adv::In a direction contrary to the sun's course; counterclockwise.
borborygmus::n::A rumbling noise in the stomach.
pandiculation::n::The act of stretching and yawning.
incomprehensibility::n::The quality of being impossible to understand.
uncharacteristically::adv::In a way that is not typical of someone.
disproportionately::adv::To a degree that is too large or small by comparison.
counterintuitive::adj::Contrary to what one would naturally expect.
indistinguishable::adj::Impossible to tell apart.
internationalization::n::Making something suitable for use in many countries.
electroencephalogram::n::A recording of the electrical activity of the brain.
otolaryngologist::n::A doctor specialising in ear, nose and throat.
oesophagus::n::The tube linking the throat and stomach.
pharmacopoeia::n::An official book listing drugs and their uses.
rhododendron::n::An evergreen shrub with large clusters of flowers.
chrysanthemum::n::A garden plant with brightly coloured, many-petalled flowers.
hemidemisemiquaver::n::A musical note lasting one sixty-fourth of a whole note.
lepidopterist::n::A person who studies or collects butterflies and moths.
thaumaturgy::n::The performance of miracles or magic.
prestidigitation::n::Sleight of hand; conjuring tricks.
ventriloquism::n::The art of speaking without moving the lips so the voice seems to come from elsewhere.
legerdemain::n::Skilful use of one's hands in conjuring; trickery.
peregrination::n::A journey, especially a long one.
perambulate::v::To walk through or around a place.
circumnavigate::v::To travel all the way around something, as by sea.
gesticulate::v::To use dramatic gestures instead of or while speaking.
obliterate::v::To destroy utterly; wipe out.
reverberate::v::To echo or resound repeatedly.
scintillate::v::To emit flashes of light; to sparkle.
undulate::v::To move in a smooth wave-like motion.
vituperate::v::To blame or insult in strong language.
cogitate::v::To think deeply about something.
ruminate::v::To think deeply about something; also what cows do.
excogitate::v::To think out or devise.
abecedarian::n::A person learning the alphabet or the basics of a subject.
absquatulate::v::To leave abruptly; to run away.
acrimonious::adj::Angry and bitter, especially in speech.
aficionado::n::A person who knows a lot about an activity and is very enthusiastic about it.
agglomeration::n::A mass or collection of things clustered together.
alacrity::n::Brisk and cheerful readiness.
amalgamate::v::To combine into one organisation or structure.
ambidextrous::adj::Able to use both hands equally well.
anachronism::n::Something belonging to a different time period than where it appears.
antediluvian::adj::Ridiculously old-fashioned; from before the Flood.
apocryphal::adj::Of doubtful authenticity, although widely told as true.
apotheosis::n::The highest point in the development of something; a glorified ideal.
arboreal::adj::Living in or relating to trees.
argot::n::The special slang of a particular group.
assiduous::adj::Showing great care and perseverance.
astringent::adj::Sharp and severe in manner; causing tissues to contract.
atavistic::adj::Relating to a throwback to an earlier ancestral type.
auspicious::adj::Conducive to success; favourable.
avuncular::adj::Kind and friendly toward a younger person, like an uncle.
bellicose::adj::Demonstrating aggression and willingness to fight.
benevolent::adj::Well meaning and kindly.
bildungsroman::n::A novel about a young person's growth to maturity.
blandishment::n::A flattering remark meant to persuade.
bombastic::adj::High-sounding but with little meaning.
braggadocio::n::Boastful or arrogant behaviour.
brobdingnagian::adj::Gigantic; enormous. From the giants in Gulliver's Travels.
bucolic::adj::Relating to the pleasant aspects of the countryside.
cabal::n::A secret political group plotting together.
calumny::n::The making of false statements to damage someone's reputation.
capricious::adj::Given to sudden changes of mood or behaviour.
catharsis::n::The release of strong feelings through art or expression.
chicanery::n::The use of trickery to achieve a political or legal purpose.
circumlocution::n::The use of many words where fewer would do.
clandestine::adj::Kept secret, especially because illicit.
cognoscenti::n::People who are especially well informed about a subject.
conflagration::n::An extensive fire that destroys a lot of land or property.
conundrum::n::A confusing and difficult problem or question.
corpulent::adj::Having a large, bulky body; fat.
crepuscular::adj::Relating to twilight; active at dawn and dusk.
curmudgeon::n::A bad-tempered, difficult person.
daedal::adj::Intricately or ingeniously formed.
dalliance::n::A casual romantic involvement; a brief, frivolous activity.
debacle::n::A sudden and ignominious failure; a fiasco.
decrepit::adj::Worn out or ruined by age or neglect.
deleterious::adj::Causing harm or damage.
demagogue::n::A leader who wins support by appealing to emotions and prejudices.
denouement::n::The final part of a story where everything is resolved.
desultory::adj::Lacking a plan, purpose or enthusiasm.
dichotomy::n::A division into two contrasting parts.
diaphanous::adj::Light, delicate and translucent.
dilettante::n::A person who dabbles in a subject without serious commitment.
disingenuous::adj::Not candid; pretending to know less than one does.
dissonance::n::A harsh combination of sounds; a lack of agreement.
doppelganger::n::A person's double or look-alike.
ebullient::adj::Cheerful and full of energy.
eclectic::adj::Deriving ideas or style from a broad range of sources.
effrontery::n::Insolent or presumptuous behaviour.
egregious::adj::Outstandingly bad; shocking.
elucidate::v::To make something clear; to explain.
emolument::n::A salary, fee or profit from employment.
enervate::v::To drain of energy or vitality.
epiphany::n::A sudden and striking realisation.
equanimity::n::Calmness and composure, especially in a difficult situation.
equivocate::v::To use ambiguous language to avoid committing to a position.
erudite::adj::Having or showing great knowledge learned from books.
esoteric::adj::Understood by only a small number of people with specialised knowledge.
etymology::n::The study of the origin and history of words.
euphemism::n::A mild word substituted for one thought too harsh.
exacerbate::v::To make a problem or feeling worse.
excoriate::v::To criticise severely; to damage the surface of skin.
exculpate::v::To show or declare that someone is not guilty.
exigent::adj::Pressing; demanding immediate attention.
extemporaneous::adj::Spoken or done without preparation.
facetious::adj::Treating serious issues with deliberately inappropriate humour.
fastidious::adj::Very attentive to accuracy and detail; hard to please.
fecund::adj::Producing or capable of producing much offspring or fruit.
felicitous::adj::Well chosen or apt; pleasing.
fortuitous::adj::Happening by a lucky chance.
fulminate::v::To express vehement protest.
garrulous::adj::Excessively talkative, especially on trivial matters.
gossamer::n::A fine, filmy substance such as spider silk; something very light.
grandiloquent::adj::Pompous or extravagant in language.
gregarious::adj::Fond of company; sociable.
halcyon::adj::Denoting a period of time that was idyllically happy.
harbinger::n::A person or thing that announces the approach of another.
hegemony::n::Leadership or dominance of one group over others.
heterogeneous::adj::Diverse in character or content.
histrionic::adj::Overly theatrical or dramatic in manner.
iconoclast::n::A person who attacks cherished beliefs or institutions.
idiosyncrasy::n::A mode of behaviour or thought peculiar to an individual.
ignominious::adj::Deserving or causing public disgrace.
immutable::adj::Unchanging over time or unable to be changed.
impecunious::adj::Having little or no money.
imperturbable::adj::Unable to be upset or excited; calm.
inchoate::adj::Just begun and so not fully formed.
incongruous::adj::Out of place; not in harmony with surroundings.
indefatigable::adj::Persisting tirelessly.
ineluctable::adj::Unable to be resisted or avoided; inescapable.
inexorable::adj::Impossible to stop or prevent.
insouciant::adj::Showing a casual lack of concern.
intransigent::adj::Unwilling to change one's views or agree.
inveterate::adj::Having a long-established habit.
irascible::adj::Having or showing a tendency to be easily angered.
jejune::adj::Naive and simplistic; dull.
juggernaut::n::A huge, powerful and unstoppable force.
kaleidoscope::n::A tube of mirrors showing changing coloured patterns; a constantly changing scene.
lachrymose::adj::Tearful, or given to weeping.
largesse::n::Generosity in giving money or gifts.
laconic::adj::Using very few words.
lugubrious::adj::Looking or sounding sad and dismal.
luminous::adj::Giving off light; bright or shining.
machination::n::A plot or scheme, typically sinister.
malapropism::n::The mistaken use of a word in place of one that sounds similar.
maelstrom::n::A powerful whirlpool; a scene of confused turmoil.
mercurial::adj::Subject to sudden or unpredictable changes of mood.
meticulous::adj::Showing great attention to detail.
miasma::n::A foul-smelling vapour; an unwholesome atmosphere.
misanthrope::n::A person who dislikes humankind.
mnemonic::n::A device such as a rhyme that aids memory.
moribund::adj::At the point of death; in terminal decline.
nefarious::adj::Wicked or criminal.
nebulous::adj::Vague and unclear.
neologism::n::A newly coined word or expression.
nonpareil::n::A person or thing with no equal.
obsequious::adj::Obedient or attentive to an excessive degree.
obstreperous::adj::Noisy and difficult to control.
omnipotent::adj::Having unlimited power.
opprobrium::n::Harsh criticism or censure; public disgrace.
oscillate::v::To swing back and forth at a regular speed.
ostentatious::adj::Characterised by showy display meant to impress.
palimpsest::n::A manuscript page scraped and written over, with traces of the older text still showing.
panacea::n::A solution for all difficulties.
paradigm::n::A typical example or model; a framework of ideas.
parsimonious::adj::Unwilling to spend money; very frugal.
pellucid::adj::Translucently clear.
penchant::n::A strong liking or tendency.
perfidious::adj::Deceitful and untrustworthy.
perfunctory::adj::Carried out with minimal effort.
pernicious::adj::Having a harmful effect, especially gradually.
perspicuous::adj::Clearly expressed and easily understood.
pertinacious::adj::Holding firmly to an opinion or course of action.
phantasmagoria::n::A sequence of dreamlike, bizarre images.
philistine::n::A person indifferent or hostile to culture and the arts.
platitude::n::A remark that is used too often to be meaningful.
plethora::n::A large or excessive amount.
precipitous::adj::Dangerously high or steep; done suddenly.
predilection::n::A preference or special liking.
prevaricate::v::To speak in an evasive way.
probity::n::The quality of having strong moral principles.
proclivity::n::A tendency to choose or do something regularly.
prodigious::adj::Remarkably or impressively great.
promulgate::v::To promote an idea widely; to announce a law.
propinquity::n::The state of being close to someone or something.
pugnacious::adj::Eager to argue or fight.
punctilious::adj::Showing great attention to correct behaviour.
pusillanimous::adj::Showing a lack of courage; timid.
quagmire::n::A soft boggy area; an awkward situation.
quintessential::adj::Representing the most perfect example of a quality.
quiescent::adj::In a state of inactivity or dormancy.
recalcitrant::adj::Having an obstinately uncooperative attitude.
recondite::adj::Little known; obscure.
redolent::adj::Strongly suggestive of something; fragrant.
rhetoric::n::The art of effective speaking or writing.
rubicund::adj::Having a ruddy complexion.
sagacious::adj::Having or showing keen mental discernment.
salubrious::adj::Health-giving; pleasant.
sanguine::adj::Optimistic, especially in a bad situation.
sartorial::adj::Relating to tailoring or clothes.
scintilla::n::A tiny trace or spark of something.
scrupulous::adj::Diligent and thorough; very careful.
sempiternal::adj::Eternal and unchanging.
serpentine::adj::Winding and twisting like a snake.
sibilant::adj::Making a hissing sound.
solipsism::n::The view that only one's own mind is sure to exist.
somnambulist::n::A sleepwalker.
soporific::adj::Tending to induce drowsiness.
specious::adj::Superficially plausible but actually wrong.
splendiferous::adj::Splendid; magnificent.
stentorian::adj::Loud and powerful in sound.
susurrus::n::A whispering or rustling sound.
taciturn::adj::Reserved or uncommunicative in speech.
tenacious::adj::Holding firmly; persistent.
tintinnabulation::n::A ringing or jingling of bells.
tergiversate::v::To make conflicting statements; to change sides.
transmogrify::v::To transform in a surprising or magical manner.
trepidation::n::A feeling of fear about something that may happen.
truculent::adj::Eager or quick to argue or fight.
turbulence::n::Violent or unsteady movement of air or water.
umbrageous::adj::Shady; or easily offended.
unctuous::adj::Excessively flattering; oily.
unfathomable::adj::Incapable of being fully explored or understood.
unequivocal::adj::Leaving no doubt; unambiguous.
untoward::adj::Unexpected and inappropriate or adverse.
vacillate::v::To waver between different opinions or actions.
vainglorious::adj::Excessively proud of oneself; boastful.
variegated::adj::Exhibiting different colours, especially as irregular patches.
venerable::adj::Accorded great respect because of age or wisdom.
verisimilitude::n::The appearance of being true or real.
vicissitude::n::A change of circumstances or fortune.
vociferous::adj::Expressing opinions loudly and forcefully.
voluminous::adj::Occupying or containing much space; very large.
wanderlust::n::A strong desire to travel.
winsome::adj::Attractive or appealing in a fresh, innocent way.
xenophobia::n::Dislike of or prejudice against people from other countries.
zeitgeist::n::The defining spirit or mood of a particular period.
mugwump::n::A person who remains aloof or independent, especially in politics.
ragamuffin::n::A person in ragged, dirty clothes, especially a child.
gobsmacked::adj::Utterly astonished.
flummox::v::To perplex someone greatly.
snollygoster::n::A shrewd, unprincipled person, especially a politician.
collywobbles::n::Stomach pains or nervousness.
pellmell::adv::In a confused, rushed manner.
higgledypiggledy::adv::In total disorder.
persnickety::adj::Placing too much emphasis on trivial details.
malarkey::n::Meaningless talk; nonsense.
balderdash::n::Senseless talk or writing.
poppycock::n::Nonsense.
codswallop::n::Nonsense. A British word.
tomfoolery::n::Foolish or silly behaviour.
shenanigans::n::Silly or high-spirited behaviour; trickery.
skedaddle::v::To run away hurriedly.
razzmatazz::n::Noisy, showy activity intended to attract attention.
brouhaha::n::A noisy and overexcited reaction to something.
kowtow::v::To act in an excessively subservient manner.
bailiwick::n::A person's area of skill or authority.
curlicue::n::A decorative curl or twist.
oxymoron::n::A figure of speech combining contradictory terms, like deafening silence.
mondegreen::n::A misheard word or phrase, especially in song lyrics.
ultracrepidarian::n::A person who gives opinions on matters outside their knowledge.
sonorous::adj::Imposingly deep and full in sound.
quodlibet::n::A light-hearted musical medley; a subtle point for debate.
nincompoop::n::A foolish or stupid person.
lickspittle::n::A person who behaves obsequiously toward superiors.
sobriquet::n::A nickname.
eleemosynary::adj::Relating to charity.
obstinate::adj::Stubbornly refusing to change.`;
const LEX = {}, ARCANE = [];
(() => { let arc = false; for (const l of DICT.split('\n')) { if (!l) continue; if (l === '#ARCANE') { arc = true; continue; } const [w, pos, def] = l.split('::'); LEX[w] = { pos, def }; if (arc) ARCANE.push(w); } })();
for (const d of Object.values(STUDY_DECKS)) for (const i of d.items) LEX[i.w] = { pos: i.pos, def: i.def, where: i.where, ex: i.ex };
const POSNAMES = { cmd: 'command', term: 'term', formula: 'formula', n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', kw: 'programming term', sym: 'symbol' };
const posName = p => p.split('/').map(x => POSNAMES[x] || x).join(' · ');
const LEXCATS = Object.assign(Object.fromEntries(Object.entries(CATS).filter(([k]) => k !== 'drill' && !CATS[k].mix).map(([k, c]) => [k, { name: c.name, words: c.words }])), { arcane: { name: 'Arcane', words: ARCANE } });
const wordCats = {}; for (const [k, c] of Object.entries(LEXCATS)) for (const w of c.words) (wordCats[w] = wordCats[w] || []).push(k);
const ARCSET = new Set(ARCANE);
const TOTAL_WORDS = Object.keys(LEX).length;
const DIFFHINT = { easy: 'Slower mobs and sparser waves. 80% XP.', normal: 'The standard pace.', hard: 'Faster mobs and denser waves. 135% XP.', insane: 'A much faster, denser horde. 180% XP.', arcane: 'Rare, long and strange words from their own lexicon, whatever the mob type. Double XP, and the fastest way to learn new words.' };
const PERKS = [
  { id: 'chill', name: 'Chill', lvl: 2, max: 5, base: 50, desc: r => 'Every correct key slows the mob by ' + 4 * r + '%, stacking up to ' + (20 + 8 * r) + '% for 1.5s.' },
  { id: 'shove', name: 'Concussion', lvl: 3, max: 5, base: 50, desc: r => 'Correct keys knock mobs back ' + 25 * r + '% harder.' },
  { id: 'prospector', name: 'Prospector', lvl: 3, max: 5, base: 70, desc: r => 'Earn ' + 10 * r + '% more glyphs.' },
  { id: 'fortitude', name: 'Fortitude', lvl: 4, max: 3, base: 130, desc: r => 'Start Waves with ' + r + ' extra heart' + (r > 1 ? 's' : '') + '.' },
  { id: 'haste', name: 'Quickened', lvl: 4, max: 5, base: 90, desc: r => 'Abilities recharge ' + 6 * r + '% faster.' },
  { id: 'greed', name: 'Fervor', lvl: 5, max: 5, base: 80, desc: r => 'Earn ' + 8 * r + '% more XP from kills and waves.' },
  { id: 'scholar', name: 'Bookish', lvl: 5, max: 3, base: 90, desc: r => 'New words pay ' + 50 * r + '% more XP and +' + r + ' glyph' + (r > 1 ? 's' : '') + '.' },
  { id: 'overcharge', name: 'Overcharge', lvl: 6, max: 5, base: 80, desc: r => 'Nova charges ' + 15 * r + '% faster.' },
  { id: 'lucky', name: 'Fortune', lvl: 6, max: 5, base: 90, desc: r => 'Elite mobs appear ' + 2 * r + '% more often.' },
  { id: 'mercy', name: 'Second Wind', lvl: 7, max: 5, base: 100, desc: r => 'One mistake every ' + Math.max(8, 36 - 6 * r) + 's will not break your combo.' },
  { id: 'momentum', name: 'Momentum', lvl: 9, max: 5, base: 100, desc: r => 'Combo tiers arrive ' + 10 * r + '% sooner.' },
  { id: 'bounty', name: 'Bounty Hunter', lvl: 10, max: 5, base: 90, desc: r => 'Bosses drop +' + 5 * r + ' glyphs.' },
  { id: 'vigor', name: 'Vigor', lvl: 8, max: 5, base: 110, desc: r => 'Heal a heart every ' + (60 - 8 * r) + ' kills in Waves.' }
];
const perkCost = (pk, n) => Math.round(pk.base * n * (1 + .2 * (n - 1)));
const perkNeed = (pk, n) => pk.lvl + 2 * (n - 1);
const MUTS = [
  { id: 'fog', label: 'Fog', lvl: 5, mults: [1.15, 1.3, 1.5], txts: ['Words are hidden until mobs reach the middle.', 'Words are hidden until mobs are close.', 'Words only appear when mobs are almost on you.'] },
  { id: 'rush', label: 'Rush', lvl: 10, mults: [1.15, 1.25, 1.5], txts: ['Mobs move 15% faster.', 'Mobs move 25% faster.', 'Mobs move 40% faster.'] },
  { id: 'iron', label: 'Iron', lvl: 18, mults: [1.15, 1.35, 1.6], txts: ['No Nova.', 'No abilities.', 'No abilities and no Nova.'] },
  { id: 'blitz', label: 'Blitz', lvl: 22, mults: [1.2, 1.4, 1.7], txts: ['Mobs arrive 15% faster.', 'Mobs arrive 30% faster.', 'Mobs arrive 45% faster.'] },
  { id: 'glass', label: 'Glass', lvl: 15, mults: [1.2, 1.5, 2], txts: ['Waves with 3 hearts.', 'Waves with 2 hearts.', 'Waves with a single heart.'], wavesOnly: true }
];
const ROMAN = ['', 'I', 'II', 'III'];
const mutMax = (u, L) => (L < u.lvl ? 0 : 1 + (L >= u.lvl + 5 ? 1 : 0) + (L >= u.lvl + 12 ? 1 : 0));
const mutTier = (id, L) => { const u = MUTS.find(x => x.id === id), v = P.sel.mut && P.sel.mut[id]; const t = v === true ? 1 : v === false || !v ? 0 : Math.floor(v); return Math.max(0, Math.min(t, mutMax(u, L === undefined ? levelFor(P.xp).level : L))); };
const fogX = r => [0, .66, .52, .38][r.mut.fog || 0];
const QPOOL = [
  { id: 'q_kills', lvl: 1, txt: n => 'Slay ' + n + ' mobs', target: 60, kind: 'sum', reward: 60, get: c => c.r.kills },
  { id: 'q_words', lvl: 1, txt: n => 'Discover ' + n + ' new words', target: 5, kind: 'sum', reward: 70, get: c => c.r.found.length },
  { id: 'q_wave', lvl: 2, txt: n => 'Reach wave ' + n + ' in Waves', target: 8, kind: 'max', reward: 80, get: c => c.r.mode === 'waves' ? c.r.wave : 0 },
  { id: 'q_wpm', lvl: 1, txt: n => 'Average ' + n + ' wpm in a run (120+ keys)', target: 45, kind: 'max', reward: 70, get: c => c.r.correct >= 120 ? c.wpm : 0 },
  { id: 'q_combo', lvl: 1, txt: n => 'Reach a ' + n + ' combo', target: 60, kind: 'max', reward: 60, get: c => c.r.bestCombo },
  { id: 'q_acc', lvl: 1, txt: n => 'Finish a run at 97%+ accuracy with 30+ kills', target: 1, kind: 'max', reward: 80, get: c => c.r.kills >= 30 && c.acc >= 97 ? 1 : 0 },
  { id: 'q_boss', lvl: 3, txt: n => 'Defeat ' + n + ' bosses', target: 2, kind: 'sum', reward: 90, get: c => c.r.bosses },
  { id: 'q_elite', lvl: 2, txt: n => 'Slay ' + n + ' elite mobs', target: 6, kind: 'sum', reward: 60, get: c => c.r.elites },
  { id: 'q_flaw', lvl: 2, txt: n => 'Clear ' + n + ' flawless waves', target: 2, kind: 'sum', reward: 70, get: c => c.r.perfect },
  { id: 'q_abil', lvl: 4, txt: n => 'Use ' + n + ' abilities', target: 8, kind: 'sum', reward: 50, get: c => c.r.useCount },
  { id: 'q_study', lvl: 1, txt: n => 'Finish a Study session', target: 1, kind: 'max', reward: 70, get: c => c.r.mode === 'study' && c.reason === 'done' ? 1 : 0 },
  { id: 'q_sprint', lvl: 1, txt: n => 'Finish a Sprint', target: 1, kind: 'max', reward: 60, get: c => c.r.mode === 'sprint' && c.reason === 'done' ? 1 : 0 }
];
const THEMES = [
  { id: 'night', label: 'Night', lvl: 1, bg: '#14151c', panel: '#1b1d27', panel2: '#232636', line: '#2d3144', dim: '#6c7391', fg: '#d9dcea', ok: '#6ff2c5', top: '#1a1c2a', bot: '#101117', side: '#1d2030' },
  { id: 'ember', label: 'Ember', lvl: 3, bg: '#1a1412', panel: '#241b17', panel2: '#2f231d', line: '#44322a', dim: '#8d7468', fg: '#ecdcd2', ok: '#ffb36b', top: '#261b16', bot: '#140e0c', side: '#2a1e18' },
  { id: 'forest', label: 'Forest', lvl: 8, bg: '#101a15', panel: '#17241d', panel2: '#1e3026', line: '#2b4638', dim: '#6f8f7d', fg: '#d7ebdf', ok: '#8dff9d', top: '#15251c', bot: '#0b120e', side: '#1a2c22' },
  { id: 'ocean', label: 'Ocean', lvl: 12, bg: '#0e1822', panel: '#142331', panel2: '#1a2f42', line: '#264560', dim: '#6c8aa6', fg: '#d5e6f5', ok: '#6cd8ff', top: '#12283a', bot: '#09111a', side: '#163044' },
  { id: 'violet', label: 'Violet', lvl: 18, bg: '#17131f', panel: '#201a2d', panel2: '#2a2240', line: '#3b3260', dim: '#8279a8', fg: '#e3dcf5', ok: '#d6a8ff', top: '#241b38', bot: '#0f0b17', side: '#271f3d' },
  { id: 'terminal', label: 'Terminal', lvl: 25, bg: '#0a0f0a', panel: '#101810', panel2: '#162016', line: '#234023', dim: '#5c8a5c', fg: '#b9f5b9', ok: '#7dff9a', top: '#0f1a0f', bot: '#060906', side: '#122012' }];
let THEME = THEMES[0];
function applyTheme() {
  const L = levelFor(P.xp).level; THEME = THEMES.find(t => t.id === P.opt.theme && t.lvl <= L) || THEMES[0];
  const s = document.documentElement.style; for (const k of ['bg', 'panel', 'panel2', 'line', 'dim', 'fg', 'ok']) s.setProperty('--' + k, THEME[k]);
}
const KEEPS = [{ id: 'mint', label: 'Mint', c: '#6ff2c5', lvl: 1 }, { id: 'amber', label: 'Amber', c: '#f6bd45', lvl: 5 }, { id: 'rose', label: 'Rose', c: '#ff8fb1', lvl: 10 }, { id: 'ice', label: 'Ice', c: '#6cc4ff', lvl: 15 }, { id: 'violet', label: 'Violet', c: '#b79bf5', lvl: 20 }, { id: 'ember', label: 'Ember', c: '#ff7a45', lvl: 25 }, { id: 'jade', label: 'Jade', c: '#4ade80', lvl: 30 }, { id: 'gold', label: 'Gold', c: '#ffe066', lvl: 40 }, { id: 'void', label: 'Void', c: '#e8e4ff', lvl: 50 }];
const MODS = { swift: 'Swift wave · mobs move faster', horde: 'Horde · a bigger crowd', heavy: 'Heavy · longer words' };
const FEATS = [
  { id: 'blood',   name: 'First Blood',   desc: 'Slay your first mob', xp: 25,  test: c => P.kills + c.r.kills >= 1 },
  { id: 'flawless',name: 'Flawless',      desc: 'Clear a wave without a single mistake', xp: 50, test: c => c.r.perfect >= 1 },
  { id: 'boss',    name: 'Bossbreaker',   desc: 'Defeat a boss', xp: 60,  test: c => c.r.bosses >= 1 },
  { id: 'w10',     name: 'Hold the Line', desc: 'Reach wave 10 in Waves', xp: 100, test: c => c.r.mode === 'waves' && c.r.wave >= 10 },
  { id: 'w20',     name: 'Unbreakable',   desc: 'Reach wave 20 in Waves', xp: 250, test: c => c.r.mode === 'waves' && c.r.wave >= 20 },
  { id: 'wpm60',   name: 'Sixty',         desc: 'Average 60 wpm over a run (150+ keys)', xp: 80,  test: c => c.wpm >= 60 && c.r.correct >= 150 },
  { id: 'wpm80',   name: 'Eighty',        desc: 'Average 80 wpm over a run', xp: 150, test: c => c.wpm >= 80 && c.r.correct >= 150 },
  { id: 'wpm100',  name: 'Triple Digits', desc: 'Average 100 wpm over a run', xp: 300, test: c => c.wpm >= 100 && c.r.correct >= 150 },
  { id: 'c100',    name: 'Centurion',     desc: 'Reach a 100 combo', xp: 60,  test: c => c.r.bestCombo >= 100 },
  { id: 'c300',    name: 'Unbroken',      desc: 'Reach a 300 combo', xp: 200, test: c => c.r.bestCombo >= 300 },
  { id: 'quick',   name: 'Quick Draw',    desc: 'Finish the 50-mob Sprint in under 60s', xp: 100, test: c => c.r.mode === 'sprint' && c.r.opt === 50 && c.reason === 'done' && c.r.clock + c.r.penalty < 60 },
  { id: 'clean',   name: 'Clean Hands',   desc: '100% accuracy with 40+ kills', xp: 80, test: c => c.r.wrong === 0 && c.r.kills >= 40 },
  { id: 'k1000',   name: 'Exterminator',  desc: 'Slay 1,000 mobs in total', xp: 150, test: c => P.kills + c.r.kills >= 1000 },
  { id: 'tools',   name: 'Toolbox',       desc: 'Use three different abilities in one run', xp: 60, test: c => Object.keys(c.r.used).length >= 3 },
  { id: 'elite',   name: 'Rune Hunter',   desc: 'Slay 5 elite mobs in one run', xp: 60, test: c => c.r.elites >= 5 },
  { id: 'drill',   name: 'Sharpen Up',    desc: 'Slay 20 mobs in Drill', xp: 40, test: c => c.r.cat === 'drill' && c.r.kills >= 20 },
  { id: 'daily',   name: 'Daily Grind',   desc: 'Slay 15 mobs of the daily bonus type', xp: 40, test: c => c.r.bonus > 1 && c.r.kills >= 15 }
];
FEATS.push(
  { id: 'bk50', name: 'Bookworm', desc: 'Discover 50 words', xp: 100, test: () => lexFound() >= 50 },
  { id: 'bk200', name: 'Linguist', desc: 'Discover 200 words', xp: 250, test: () => lexFound() >= 200 },
  { id: 'bk500', name: 'Lexicographer', desc: 'Discover 500 words', xp: 500, test: () => lexFound() >= 500 },
  { id: 'master25', name: 'Committed to Memory', desc: 'Pop 25 different words ten times each', xp: 150, test: () => lexMastered() >= 25 },
  { id: 'arcanist', name: 'Arcanist', desc: 'Slay 20 Arcane mobs in one run', xp: 100, test: c => c.r.diff.arcane && c.r.kills >= 20 }
);
FEATS.push(
  { id: 'insane10', name: 'Out of Your Mind', desc: 'Reach wave 10 in Waves on Insane', xp: 250, test: c => c.r.mode === 'waves' && c.r.diffId === 'insane' && c.r.wave >= 10 },
  { id: 'insane_study', name: 'Command Line Hero', desc: 'Finish a 40-command Study session on Insane at 90%+ accuracy', xp: 250, test: c => c.r.mode === 'study' && c.r.opt === 40 && c.r.diffId === 'insane' && c.reason === 'done' && c.acc >= 90 },
  { id: 'mut3', name: 'Maximum Pain', desc: 'Slay 40 mobs with a level III modifier on', xp: 200, test: c => Object.values(c.r.mut).some(v => v >= 3) && c.r.kills >= 40 },
  { id: 'sess_up', name: "Teacher's Pet", desc: 'Upload your first file to Study session', xp: 40, sess: 1, test: () => (P.uploads || 0) >= 1 },
  { id: 'sess1', name: 'First Lecture', desc: 'Finish a Study session', xp: 60, sess: 1, test: () => (P.sessions || 0) >= 1 },
  { id: 'letters_run', name: 'Pure Letters', desc: 'Finish a run with Letters only on', xp: 40, test: c => !!c.r.letters && c.r.kills >= 20 },
  { id: 'study_base', name: 'Clean Hands', desc: 'Finish a Study session on Base commands only', xp: 60, test: c => c.r.mode === 'study' && c.reason === 'done' && !!c.r.base },
  { id: 'study_aplus', name: 'Top of the Class', desc: 'Finish a Study session of 10+ words with an A+ grade', xp: 100, test: c => c.r.mode === 'study' && c.reason === 'done' && c.r.kills >= 10 && c.acc >= 99 },
  { id: 'study_topic', name: 'Specialist', desc: 'Finish a Study session on chosen topics', xp: 70, test: c => c.r.mode === 'study' && c.reason === 'done' && c.r.topics && c.r.topics.length > 0 },
  { id: 'topic_master', name: 'Topic Master', desc: 'Pop every entry of any Study topic 3 times', xp: 200, test: () => Object.values(STUDY_DECKS).some(d => (d.topics || []).some(topicMastered)) },
  { id: 'sess_calc', name: 'Number Cruncher', desc: 'Solve 10 worked problems from your files', xp: 120, sess: 1, test: () => (P.sessCalc || 0) >= 10 },
  { id: 'sess_weak', name: 'Fix the Gaps', desc: 'Finish a Weak spots session', xp: 80, sess: 1, test: () => !!P.sessWeak },
  { id: 'sess10', name: 'Dedicated Student', desc: 'Finish 10 Study sessions', xp: 150, sess: 1, test: () => (P.sessions || 0) >= 10 },
  { id: 'sess_perfect', name: "Straight A's", desc: 'Finish a Study session of 10+ questions with no mistakes', xp: 150, sess: 1, test: () => !!P.sessPerfect },
  { id: 'sess500', name: 'Syllabus Scholar', desc: 'Answer 500 Study session questions correctly', xp: 250, sess: 1, test: () => (P.sessCorrect || 0) >= 500 },
  { id: 'study_begin', name: 'Fresh Start', desc: 'Finish a Study session on Beginner', xp: 40, test: c => c.r.mode === 'study' && c.reason === 'done' && c.r.diffId === 'beginner' },
  { id: 'study1', name: 'Study Hall', desc: 'Finish a Study session', xp: 60, test: c => c.r.mode === 'study' && c.reason === 'done' },
  { id: 'study40', name: 'Deep Study', desc: 'Finish a 40-command Study session at 95%+ accuracy', xp: 150, test: c => c.r.mode === 'study' && c.r.opt === 40 && c.reason === 'done' && c.acc >= 95 },
  { id: 'study_hard', name: 'No Notes Needed', desc: 'Finish a Study session on Hard or Arcane', xp: 150, test: c => c.r.mode === 'study' && c.reason === 'done' && (c.r.diffId === 'hard' || c.r.diffId === 'arcane') },
  { id: 'k5000', name: 'Annihilator', desc: 'Slay 5,000 mobs in total', xp: 300, test: c => P.kills + c.r.kills >= 5000 },
  { id: 'marathon', name: 'Marathoner', desc: 'Slay 70 mobs in a 120s Timed run', xp: 150, test: c => c.r.mode === 'timed' && c.r.opt === 120 && c.r.kills >= 70 },
  { id: 'pure30', name: 'Pristine', desc: 'Type 30 clean words in one run', xp: 100, test: c => c.r.cleanWords >= 30 },
  { id: 'gauntlet', name: 'Gauntlet Runner', desc: 'Reach wave 5 in a Gauntlet', xp: 200, test: c => c.r.mode === 'waves' && c.r.opt === 2 && c.r.wave >= 5 },
  { id: 'gauntlet10', name: 'Titanslayer', desc: 'Reach wave 10 in a Gauntlet', xp: 400, test: c => c.r.mode === 'waves' && c.r.opt === 2 && c.r.wave >= 10 },
  { id: 'twomut', name: 'Challenger', desc: 'Slay 30 mobs with two challenge modifiers on', xp: 150, test: c => Object.values(c.r.mut).filter(Boolean).length >= 2 && c.r.kills >= 30 },
  { id: 'ironclad', name: 'Ironclad', desc: 'Slay 30 mobs with Iron on at any level', xp: 150, test: c => c.r.mut.iron && c.r.kills >= 30 },
  { id: 'hoard', name: "Dragon's Hoard", desc: 'Break 3 gold elites in one run', xp: 80, test: c => (c.r.golds || 0) >= 3 },
  { id: 'forged', name: 'Forged', desc: 'Own 10 perk ranks in total', xp: 100, test: () => Object.values(P.perks || {}).reduce((a, b) => a + b, 0) >= 10 },
  { id: 'maxperk', name: 'Mastercraft', desc: 'Max out any perk', xp: 150, test: () => PERKS.some(pk => perkRank(pk.id) >= pk.max) },
  { id: 'quests10', name: 'Errand Runner', desc: 'Complete 10 daily quests', xp: 120, test: () => (P.qn || 0) >= 10 },
  { id: 'streak7', name: 'Week of Words', desc: 'Reach a 7 day streak', xp: 150, test: () => (P.streak || 0) >= 7 },
  { id: 'lvl25', name: 'Seasoned', desc: 'Reach level 25', xp: 100, test: () => levelFor(P.xp).level >= 25 }
);
for (const [k, c] of Object.entries(LEXCATS)) FEATS.push({ id: 'sch_' + k, name: c.name + ' Scholar', desc: 'Discover every ' + c.name + ' word', xp: k === 'arcane' ? 400 : k === 'cipher' ? 200 : 150, test: () => c.words.every(w => P.lex[w] && P.lex[w][1] > 0) });
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function dailyCat() {
  const L = levelFor(P.xp).level, ids = Object.keys(CATS).filter(k => k !== 'drill' && !CATS[k].study && CATS[k].unlock <= L);
  let h = 7; for (const c of todayKey()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ids[h % ids.length];
}
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
const dayNum = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const streakNow = () => (P.last >= dayNum() - 1 ? P.streak || 0 : 0);
const perkRank = id => (P.perks && P.perks[id]) || 0;
function questState() {
  const d = dayNum();
  if (!P.q || P.q.day !== d) {
    const L = levelFor(P.xp).level, pool = QPOOL.filter(q => L >= q.lvl); let h = (d * 2654435761) >>> 0; const ids = [];
    while (ids.length < 3 && ids.length < pool.length) { h = (h * 1664525 + 1013904223) >>> 0; const q = pool[h % pool.length]; if (!ids.includes(q.id)) ids.push(q.id); }
    P.q = { day: d, ids, prog: {}, done: {}, bonus: 0 };
  }
  return P.q;
}
const lexOf = w => P.lex[w] || (P.lex[w] = [0, 0, 0]);
const lexFound = () => { let n = 0; for (const w in P.lex) if (LEX[w] && P.lex[w][1] > 0) n++; return n; };
const lexMastered = () => { let n = 0; for (const w in P.lex) if (LEX[w] && P.lex[w][1] >= 10) n++; return n; };
const lexKeys = phrase => (LEX[phrase] ? [phrase] : phrase.split(' '));
function markSeen(phrase) { for (const w of lexKeys(phrase)) if (LEX[w]) lexOf(w)[0]++; }
function markPopped(phrase) {
  const out = { fresh: [], mastered: [] };
  for (const w of lexKeys(phrase)) {
    if (!LEX[w]) continue;
    const e = lexOf(w); e[1]++;
    if (e[1] === 1) { e[2] = Date.now(); out.fresh.push(w); }
    if (e[1] === 10) out.mastered.push(w);
  }
  return out;
}
const keepColor = () => { const k = KEEPS.find(k => k.id === P.opt.keep && levelFor(P.xp).level >= k.lvl) || KEEPS[0]; return k.c; };
const ABILS = {
  frost: { label: 'Frost',     sym: '←', lvl: 4,  cd: 25, dur: 3.5 },
  mend:  { label: 'Mend',      sym: '→', lvl: 8,  cd: 45 },
  surge: { label: 'Overclock', sym: '↑', lvl: 11, cd: 40, dur: 8 },
  aegis: { label: 'Aegis',     sym: '↓', lvl: 14, cd: 50 }
};
const UNLOCKS = [
  { lvl: 1, txt: 'Common and Fantasy mobs' },
  { lvl: 3, txt: 'Hard difficulty' },
  { lvl: 3, txt: 'Nature mobs' },
  { lvl: 4, txt: 'Frost: freeze every mob for 3.5s (←)' },
  { lvl: 5, txt: '+1 heart' },
  { lvl: NOVA_LVL, txt: 'Nova blast (press Enter at full charge)' },
  { lvl: 7, txt: 'Space mobs' },
  { lvl: 8, txt: 'Mend: restore a heart, Waves only (→)' },
  { lvl: 9, txt: 'Code mobs' },
  { lvl: 10, txt: '+1 heart' },
  { lvl: 11, txt: 'Overclock: double XP for 8s (↑)' },
  { lvl: 13, txt: 'Cipher mobs' },
  { lvl: 14, txt: 'Aegis: block the next leak (↓)' },
  { lvl: 15, txt: '+1 heart' },
  { lvl: 20, txt: '+1 heart' }
];
UNLOCKS.push({ lvl: 2, txt: 'Drill mobs: words built from your weak keys' }, { lvl: 5, txt: 'Amber crystal' }, { lvl: 10, txt: 'Rose crystal' }, { lvl: 15, txt: 'Ice crystal' }, { lvl: 20, txt: 'Violet crystal' });
for (const k of ['kitchen', 'ocean', 'myth', 'science']) UNLOCKS.push({ lvl: CATS[k].unlock, txt: CATS[k].name + ' mobs' });
UNLOCKS.push({ lvl: 10, txt: 'Gauntlet: a Waves variant with a boss in every wave' }, { lvl: 25, txt: 'Ember crystal' }, { lvl: 30, txt: 'Jade crystal' }, { lvl: 40, txt: 'Gold crystal' }, { lvl: 50, txt: 'Void crystal' });
UNLOCKS.sort((a, b) => a.lvl - b.lvl);
for (const pk of PERKS) UNLOCKS.push({ lvl: pk.lvl, txt: 'Forge perk: ' + pk.name });
for (const u of MUTS) for (let t = 1; t <= 3; t++) UNLOCKS.push({ lvl: u.lvl + (t === 1 ? 0 : t === 2 ? 5 : 12), txt: 'Challenge: ' + u.label + ' ' + ROMAN[t] + '. ' + u.txts[t - 1] });
for (const t of THEMES.slice(1)) UNLOCKS.push({ lvl: t.lvl, txt: t.label + ' colour theme' });
UNLOCKS.sort((a, b) => a.lvl - b.lvl);

const needed = n => 80 + 40 * (n - 1) + 8 * (n - 1) * (n - 1);
function levelFor(xp) {
  let lvl = 1, rem = Math.max(0, xp);
  while (lvl < 99) { const need = needed(lvl); if (rem < need) return { level: lvl, into: rem, need }; rem -= need; lvl++; }
  return { level: 99, into: 1, need: 1 };
}
const rankFor = l => { let t = RANKS[0][1]; for (const [lv, name] of RANKS) if (l >= lv) t = name; return t; };
const maxHeartsFor = l => Math.min(8, 4 + Math.floor(l / 5));
const fmtTime = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return m + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const fmtNum = n => Math.round(n).toLocaleString('en-US');

/* ───────────── profile ───────────── */
const KEY = 'wordwarden.v1';
const defaults = () => ({ name: '', xp: 0, kills: 0, chars: 0, runs: 0, bestWpm: 0, bestWave: 0, rec: {}, muted: false, feats: {}, keys: {}, lex: {}, streak: 0, last: -1, glyphs: 0, perks: {}, q: null, hist: [], weak: {}, sessWeak: 0, sessCalc: 0, sessions: 0, sessCorrect: 0, sessPerfect: 0, uploads: 0, opt: { shake: true, label: 1, keep: 'mint', hints: true, vol: 1, theme: 'night' },
  sel: { mode: 'waves', opt: { timed: 60, sprint: 50, study: 20 }, cat: 'common', deck: 'study_cisco', diff: 'normal', mut: { fog: 0, rush: 0, glass: 0, iron: 0, blitz: 0 } } });
let P = defaults();
try { const j = JSON.parse((window.wwDesktop && window.wwDesktop.load()) || localStorage.getItem(KEY)); if (j && typeof j === 'object') { P = Object.assign(defaults(), j); P.sel = Object.assign(defaults().sel, j.sel || {}); P.opt = Object.assign(defaults().opt, j.opt || {}); } } catch (e) {}
const save = () => { const j = JSON.stringify(P); try { localStorage.setItem(KEY, j); } catch (e) {} try { if (window.wwDesktop) window.wwDesktop.save(j); } catch (e) {} };
const curLevel = () => levelFor(P.xp).level;

/* ───────────── audio ───────────── */
let actx = null;
function ensureAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { actx = null; }
}
function tone(f, d = .08, type = 'sine', v = .05, slide = 0, delay = 0) {
  if (P.muted || !actx) return;
  try {
    const t0 = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + d);
    const vv = v * (P.opt.vol === undefined ? 1 : P.opt.vol); g.gain.setValueAtTime(Math.max(.0002, vv), t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + d + .03);
  } catch (e) {}
}
const SCALE = [0, 2, 4, 7, 9];
const sfx = {
  key(c) { const i = Math.min(c, 29); tone(300 * Math.pow(2, (SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12), .07, 'triangle', .035); },
  miss() { tone(130, .12, 'square', .03, .6); },
  kill() { tone(520, .1, 'triangle', .05, 1.6); tone(780, .12, 'sine', .035, 1.3, .05); },
  breach() { tone(110, .35, 'sawtooth', .07, .4); },
  wave() { tone(392, .12, 'triangle', .05); tone(523, .12, 'triangle', .05, 0, .1); tone(659, .2, 'triangle', .05, 0, .2); },
  level() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .05, 0, i * .09)); },
  nova() { tone(220, .5, 'sawtooth', .06, 3); tone(880, .4, 'sine', .04, .3, .05); },
  boss() { tone(90, .6, 'sawtooth', .07, .6); tone(135, .6, 'square', .03, .6, .05); },
  disc() { tone(784, .12, 'sine', .04); tone(1175, .25, 'sine', .035, 0, .08); }
};

/* ───────────── menu ───────────── */
const menu = $('#menu'), gameEl = $('#game');
let screen = 'menu', tab = 'ladder';

function typeMark() {
  const el = $('#markText'), text = 'wordwarden';
  if (!el) return;
  if (reduceMotion) { el.textContent = text; return; }
  let i = 0; const id = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(id); }, 70);
}

function seg(el, items, isOn, onPick) {
  el.textContent = '';
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(isOn(it)));
    b.textContent = it.label;
    if (it.dot) { const d = document.createElement('span'); d.className = 'dot'; d.style.background = it.dot; b.prepend(d); }
    if (it.lock) { b.disabled = true; const s = document.createElement('span'); s.className = 'lock'; s.textContent = 'Lv ' + it.lock; b.appendChild(s); }
    else b.addEventListener('click', () => onPick(it));
    el.appendChild(b);
  }
}

function renderMenu() {
  const lv = levelFor(P.xp), L = lv.level;
  $('#pLvl').textContent = L;
  $('#pRank').textContent = rankFor(L);
  $('#pBar').style.width = (lv.into / lv.need * 100).toFixed(1) + '%';
  $('#pXp').textContent = fmtNum(P.xp) + ' xp total';
  $('#pNext').textContent = fmtNum(lv.need - lv.into) + ' to level ' + (L + 1);
  const acc = '';
  $('#pMini').innerHTML = '';
  for (const [k, v] of [['runs', P.runs], ['kills', fmtNum(P.kills)], ['best wpm', Math.round(P.bestWpm)], ['best wave', P.bestWave], ['words', lexFound() + '/' + TOTAL_WORDS], ['glyphs', fmtNum(P.glyphs || 0)]].concat(streakNow() > 0 ? [['streak', streakNow() + 'd']] : [])) {
    const s = document.createElement('span'); s.append(k + ' '); const b = document.createElement('b'); b.textContent = v; s.appendChild(b); $('#pMini').appendChild(s);
  }
  $('#callsign').value = P.name;
  if ($('#launcherCallsign')) $('#launcherCallsign').value = P.name;
  if ($('#launcherLvl')) $('#launcherLvl').textContent = L;
  if ($('#launcherXp')) $('#launcherXp').textContent = fmtNum(P.xp);
  if ($('#launcherStreak')) $('#launcherStreak').textContent = streakNow();
  if ($('#launcherRuns')) $('#launcherRuns').textContent = P.runs;
  if ($('#launcherWpm')) $('#launcherWpm').textContent = Math.round(P.bestWpm);
  $('#muteBtn').textContent = P.muted ? 'sound off' : 'sound on';

  const S = P.sel;
  seg($('#modeSeg'), Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })), it => it.id === S.mode, it => { S.mode = it.id; save(); renderSetup(); });
  renderSetup();
}
function renderSetup() {
  const S = P.sel, L = curLevel(), m = MODES[S.mode];
  seg($('#modeSeg'), Object.entries(MODES).map(([id, mm]) => ({ id, label: mm.label })), it => it.id === S.mode, it => { S.mode = it.id; save(); renderSetup(); });
  $('#modeHint').textContent = m.hint + (m.optHint ? m.optHint[S.opt[S.mode] || 1] : '');
  const opt = $('#optSeg');
  if (m.opts) {
    opt.hidden = false;
    if (S.mode === 'waves' && S.opt.waves === 2 && L < 10) S.opt.waves = 1;
    if (!m.opts.includes(S.opt[S.mode])) S.opt[S.mode] = m.opts[0];
    seg(opt, m.opts.map(v => ({ v, label: m.fmt(v), lock: S.mode === 'waves' && v === 2 && L < 10 ? 10 : 0 })), it => it.v === S.opt[S.mode], it => { S.opt[S.mode] = it.v; save(); renderSetup(); });
  } else { opt.hidden = true; opt.textContent = ''; }
  const isStudy = S.mode === 'study';
  if (!CATS[S.deck] || !CATS[S.deck].study) S.deck = 'study_cisco';
  if (!CATS[S.cat] || CATS[S.cat].study || CATS[S.cat].unlock > L) S.cat = 'common';
  const daily = dailyCat();
  $('#catLbl').textContent = isStudy ? 'Deck' : 'Mobs';
  seg($('#catSeg'), Object.entries(CATS).filter(([id, c]) => !!c.study === isStudy).map(([id, c]) => ({ id, label: c.name + (id === daily ? ' ★' : ''), lock: c.unlock > L ? c.unlock : 0 })), it => it.id === (isStudy ? S.deck : S.cat), it => { if (isStudy) S.deck = it.id; else S.cat = it.id; save(); renderSetup(); });
  renderOptions(); renderTopics(isStudy); renderBase(isStudy); renderChars();
  $('#catHint').textContent = isStudy ? CATS[S.deck].blurb + '  ' + CATS[S.deck].words.length + ' entries. The Lexicon explains each one once you pop it.' : S.diff === 'arcane' ? 'Arcane difficulty draws from its own lexicon of rare words, so the mob type has no effect.' : CATS[S.cat].blurb + '  ★ Today\'s bonus: ' + CATS[daily].name + ' mobs, +50% XP.';
  if (DIFFS[S.diff].unlock > L || (DIFFS[S.diff].study && !isStudy)) S.diff = 'normal';
  seg($('#diffSeg'), Object.entries(DIFFS).filter(([id, d]) => !d.study || isStudy).map(([id, d]) => ({ id, label: d.label, lock: d.unlock > L ? d.unlock : 0 })), it => it.id === S.diff, it => { S.diff = it.id; save(); renderSetup(); });
  $('#diffHint').textContent = isStudy ? ({ beginner: 'The basics of each subject only: the commands and terms you meet first. Slowest pace, easy to learn. 60% XP.', easy: 'Short commands, up to 14 characters. Slower pace.', normal: 'Medium commands, 8 to 32 characters.', hard: 'Long commands, 16 characters and up. Faster pace.', insane: 'Very long commands, 22 characters and up, at a much faster pace. 180% XP.', arcane: 'Expert: only the very longest commands, 30 characters and up. Double XP.' })[S.diff] : (DIFFHINT[S.diff] || '');
  renderMutators();
}

function renderSum() {
  const S = P.sel, m = MODES[S.mode], el = $('#sumLine'); if (!el) return;
  const parts = [m.label + (m.opts ? ' ' + m.fmt(S.opt[S.mode] || m.opts[0]) : ''), S.mode === 'study' ? (CATS[S.deck] || CATS.study_cisco).name : (DIFFS[S.diff] && DIFFS[S.diff].arcane ? 'Arcane lexicon' : CATS[S.cat].name), (DIFFS[S.diff] || DIFFS.normal).label];
  const on = MUTS.filter(u => S.mut && S.mut[u.id] > 0); if (on.length) parts.push(on.map(u => u.label + ' ' + ROMAN[S.mut[u.id]]).join(', '));
  el.textContent = 'Ready: ' + parts.join(' · ');
}
function renderMutators() {
  const S = P.sel, L = curLevel(); if (!S.mut) S.mut = {};
  for (const u of MUTS) S.mut[u.id] = mutTier(u.id, L);
  seg($('#mutSeg'), MUTS.map(u => ({ id: u.id, label: u.label + (S.mut[u.id] ? ' ' + ROMAN[S.mut[u.id]] : ''), lock: u.lvl > L ? u.lvl : 0 })), it => S.mut[it.id] > 0, it => {
    const u = MUTS.find(x => x.id === it.id), mx = mutMax(u, L), c = S.mut[u.id] + 1; S.mut[u.id] = c > mx ? 0 : c; save(); renderMutators();
  });
  let mult = 1; const on = MUTS.filter(u => S.mut[u.id] > 0); on.forEach(u => (mult *= u.mults[S.mut[u.id] - 1]));
  $('#mutHint').textContent = on.length ? on.map(u => u.label + ' ' + ROMAN[S.mut[u.id]] + ': ' + u.txts[S.mut[u.id] - 1]).join(' ') + ' XP and glyphs x' + mult.toFixed(2) + '.' : 'Optional handicaps that multiply your XP and glyphs. Click one to turn it on, click again to raise its level (I to III) and once more to turn it off. Higher levels unlock as you level.';
  renderSum();
}
const TIPS = [
  'Type a word with no mistakes for a <b>clean word</b> bonus: +25% XP.',
  'Gold-ringed elites sometimes drop a <b>glyph hoard</b>.',
  'Press <b>Tab</b> to cycle through active targets.',
  'Check the <b>Quests</b> tab: three fresh goals every day.',
  'The Forge perk <b>Second Wind</b> forgives one slip every few seconds.',
  'Press <b>F</b> for the Forge and <b>L</b> for the Lexicon from the menu.',
  'Press <b>1</b> to <b>5</b> in the menu to pick a mode.',
  'Press <b>S</b> to open Study session and play your own notes or slides.',
  'In Study, commands you miss come back more often until you get them right.',
  'Click a challenge modifier again to raise its level up to III.',
  'Your daily streak adds up to +30% XP.',
  'Low on hearts? The screen edges will glow red.',
  'Export your <b>save code</b> now and then so you can move devices.',
  'Weak keys? Try the <b>Drill</b> category once you reach level 2.'
];
function renderTip() { const t = $('#tip'); if (t) t.innerHTML = 'Tip: ' + TIPS[(dayNum() + P.runs) % TIPS.length]; }
const encSave = () => { try { return 'WW1.' + btoa(unescape(encodeURIComponent(JSON.stringify(P)))); } catch (e) { return ''; } };
function decSave(txt) {
  txt = (txt || '').trim(); if (!txt.startsWith('WW1.')) throw new Error('not a Wordwarden save code');
  const j = JSON.parse(decodeURIComponent(escape(atob(txt.slice(4)))));
  if (!j || typeof j !== 'object' || typeof j.xp !== 'number') throw new Error('save code is damaged');
  return j;
}
const ADMIN_CODE = 'WW-ADMIN-OMNI-7K42', RESTORE_CODE = 'WW-RESTORE';
function adminMax() {
  try { localStorage.setItem(KEY + '.backup', JSON.stringify(P)); } catch (e) {}
  const keep = { name: P.name, opt: P.opt, sel: P.sel, muted: P.muted };
  let xp = 0; for (let l = 1; l < 99; l++) xp += needed(l);
  const now = Date.now(), d = defaults();
  Object.assign(P, d, keep);
  P.xp = xp + 5000; P.kills = 50000; P.chars = 400000; P.runs = 999; P.bestWpm = 180; P.bestWave = 50;
  P.rec = {};
  for (const [id, m] of Object.entries(MODES)) {
    if (id === 'zen') continue;
    const ks = id === 'waves' ? [['waves', 50], ['waves:2', 25]] : m.opts ? m.opts.map(v => [id + ':' + v, id === 'timed' ? v * 3.5 : Math.round(v * 45) / 10]) : [[id, 100]];
    for (const [k, best] of ks) P.rec[k] = { best, wpm: 180 };
  }
  P.feats = {}; for (const f of FEATS) P.feats[f.id] = 1;
  P.keys = {}; for (const ch of 'abcdefghijklmnopqrstuvwxyz') P.keys[ch] = [3000, 60];
  P.lex = {}; for (const w of Object.keys(LEX)) P.lex[w] = [60, 15, now - Math.floor(Math.random() * 30) * 864e5];
  P.streak = 99; P.last = dayNum(); P.glyphs = 999999; P.qn = 500; P.dg = dayNum();
  P.perks = {}; for (const pk of PERKS) P.perks[pk.id] = pk.max;
  P.sessWeak = 1; P.sessCalc = 999; P.sessions = 999; P.sessCorrect = 99999; P.sessPerfect = 1; P.uploads = 20;
  P.weak = {}; P.q = null; P.hist = []; P.admin = true;
  for (const k in P.sel.mut) P.sel.mut[k] = 0;
  save(); renderMenu(); renderSetup(); renderPanel(); renderTip();
}
let svOpen = false;
function svMsg(t) { $('#svMsg').textContent = t; }
function renderSave() {
  seg($('#saveSeg'), [{ id: 'sv', label: svOpen ? 'Hide save code' : 'Save code (export / import)' }], () => false, () => {
    svOpen = !svOpen; $('#svBox').hidden = !svOpen; if (svOpen) { $('#svText').value = encSave(); svMsg('This is your whole profile. Keep it somewhere safe. Paste a code here and press load to restore it.'); }
    renderSave();
  });
}
$('#svCopy').addEventListener('click', async () => {
  const ta = $('#svText'); ta.value = encSave(); ta.focus(); ta.select();
  try { await navigator.clipboard.writeText(ta.value); svMsg('Copied. Paste it into a note or message to keep a backup.'); }
  catch (e) { try { document.execCommand('copy'); svMsg('Copied (or selected: press Ctrl/Cmd+C).'); } catch (e2) { svMsg('Selected: press Ctrl/Cmd+C to copy.'); } }
});
$('#svLoad').addEventListener('click', () => {
  const raw = $('#svText').value.trim();
  if (raw === ADMIN_CODE) { adminMax(); $('#svText').value = ''; svMsg('Admin profile loaded: level 99, every word mastered, every feat, every perk maxed. Your previous save was backed up. Paste WW-RESTORE to get it back.'); return; }
  if (raw === RESTORE_CODE) {
    try { const b = JSON.parse(localStorage.getItem(KEY + '.backup')); if (!b) throw 0; const d = defaults(); for (const k in P) delete P[k]; Object.assign(P, d, b); P.sel = Object.assign(defaults().sel, b.sel || {}); P.opt = Object.assign(defaults().opt, b.opt || {}); save(); renderMenu(); renderSetup(); renderPanel(); svMsg('Your previous save is back.'); }
    catch (e) { svMsg('There is no backup to restore.'); }
    return;
  }
  try {
    const j = decSave($('#svText').value);
    const d = defaults(); P = Object.assign(d, j); P.sel = Object.assign(defaults().sel, j.sel || {}); P.opt = Object.assign(defaults().opt, j.opt || {});
    save(); svMsg('Loaded. Level ' + levelFor(P.xp).level + ', ' + fmtNum(P.kills) + ' kills.'); renderMenu(); renderTip();
  } catch (e) { svMsg('Could not load: ' + e.message + '.'); }
});
const isLetters = w => /^[A-Za-z ]+$/.test(w);
const charPool = ws => { if (!run || !run.letters) return ws; const f = ws.filter(isLetters); return f.length >= (run.mode === 'study' ? 6 : 12) ? f : ws; };
function renderChars() {
  const S = P.sel;
  seg($('#charSeg'), [{ id: 0, label: 'All characters' }, { id: 1, label: 'Letters only' }], it => !!S.letters === !!it.id, it => { S.letters = !!it.id; save(); renderSetup(); });
  $('#charHint').textContent = S.letters ? 'Every word is made of letters and spaces only. No digits, dots, hyphens or symbols. Works in every mode.' : 'Turn on Letters only to remove digits and special characters from the words, in every mode.';
}
function renderBase(isStudy) {
  for (const id of ['baseLbl', 'baseSeg', 'baseHint']) $('#' + id).hidden = !isStudy;
  if (!isStudy) return;
  const S = P.sel, sel = (S.topics || {})[S.deck] || [], n = studyWords(S.deck, sel).filter(isBaseCmd).length;
  seg($('#baseSeg'), [{ id: 0, label: 'Everything' }, { id: 1, label: 'Base commands only' }], it => !!S.base === !!it.id, it => { S.base = !!it.id; save(); renderSetup(); });
  $('#baseHint').textContent = S.base ? (n >= 6 ? n + ' short commands: letters, spaces and hyphens only. No numbers, quotes, paths or symbols. Formulas and terms are left out.' : (n ? 'This selection has only ' + n + ' base commands, so all of it is used.' : 'This deck is formulas and terms, not commands, so all of it is used.')) : 'Switch to Base commands only for easy-to-type commands with no numbers or symbols.';
}
function renderTopics(isStudy) {
  const S = P.sel, c = CATS[S.deck], tl = isStudy && c && c.topics && c.topics.length ? c.topics : null;
  for (const id of ['topLbl', 'topSeg', 'topHint']) $('#' + id).hidden = !tl;
  if (!tl) return;
  S.topics = S.topics || {}; const sel = (S.topics[S.deck] || []).filter(id => tl.some(t => t.id === id)); S.topics[S.deck] = sel;
  const items = [{ id: '*', label: 'All' }, ...tl.map(t => { const got = t.words.filter(w => P.lex[w] && P.lex[w][1] >= 3).length; return { id: t.id, label: t.label + ' ' + got + '/' + t.words.length + (got === t.words.length ? ' ★' : '') }; })];
  seg($('#topSeg'), items, it => it.id === '*' ? !sel.length : sel.includes(it.id), it => { if (it.id === '*') S.topics[S.deck] = []; else { const i = sel.indexOf(it.id); if (i >= 0) sel.splice(i, 1); else sel.push(it.id); } save(); renderSetup(); });
  $('#topHint').textContent = sel.length ? 'Only ' + sel.map(id => tl.find(t => t.id === id).label).join(' + ') + ': ' + studyWords(S.deck, sel).length + ' entries. Tap a topic again to remove it.' : 'Pick one or more topics to drill just those, for example DHCP plus Port security. The numbers show how many you have popped 3 or more times; ★ means mastered.';
}
function renderOptions() {
  const items = [{ id: 'shake', label: 'Shake ' + (P.opt.shake ? 'on' : 'off') }, { id: 'hints', label: 'Word hints ' + (P.opt.hints ? 'on' : 'off') }, { id: 'vol', label: 'Volume ' + Math.round((P.opt.vol === undefined ? 1 : P.opt.vol) * 100) + '%' }, { id: 's', v: .9, label: 'Text S' }, { id: 'm', v: 1, label: 'Text M' }, { id: 'l', v: 1.25, label: 'Text L' }];
  seg($('#optSeg2'), items, it => it.id === 'shake' ? P.opt.shake : it.id === 'hints' ? P.opt.hints : it.id === 'vol' ? false : Math.abs(P.opt.label - it.v) < .01,
    it => { if (it.id === 'shake') P.opt.shake = !P.opt.shake; else if (it.id === 'hints') P.opt.hints = !P.opt.hints; else if (it.id === 'vol') { const v = P.opt.vol === undefined ? 1 : P.opt.vol; P.opt.vol = v > .7 ? .6 : v > .4 ? .3 : 1; sfx.disc(); } else P.opt.label = it.v; save(); renderOptions(); });
  const L = curLevel();
  seg($('#keepSeg'), KEEPS.map(k => ({ id: k.id, label: k.label + ' crystal', dot: k.c, lock: k.lvl > L ? k.lvl : 0 })), it => it.id === P.opt.keep, it => { P.opt.keep = it.id; save(); renderOptions(); });
  seg($('#themeSeg'), THEMES.map(t => ({ id: t.id, label: t.label + ' theme', dot: t.ok, lock: t.lvl > L ? t.lvl : 0 })), it => it.id === THEME.id, it => { P.opt.theme = it.id; save(); renderOptions(); });
  applyTheme();
}

/* cloud ladder (db capability, optional) */
let DB = null, UID = null, lbRows = [], lbState = 'pending';
function renderPanel() {
  const el = $('#panel'); el.textContent = '';
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  if (tab === 'ladder') {
    const note = document.createElement('p'); note.className = 'note';
    const myLv = curLevel();
    if (lbState === 'live') {
      if (!lbRows.length) { note.textContent = 'Nobody is on the ladder yet. Finish a run to take first place.'; el.appendChild(note); return; }
      lbRows.forEach((r, i) => el.appendChild(ladderRow(i + 1, r.name || 'Warden', r.level || 1, r.xp || 0, r.id === UID, r.words)));
      if (UID && !lbRows.some(r => r.id === UID) && P.xp > 0) { note.textContent = 'You are below the top ' + lbRows.length + '. Keep climbing.'; el.appendChild(note); }
    } else {
      note.textContent = lbState === 'local' ? 'Offline mode. Your progress is saved on this device. Your standing is shown below.' : lbState === 'pending' ? 'Connecting to the ladder…' : 'The shared ladder needs a signed-in viewer with edit access to the page. Your own standing is shown below.';
      el.appendChild(note);
      if (P.xp > 0) el.appendChild(ladderRow(1, P.name || 'You', myLv, P.xp, true, lexFound()));
    }
  } else if (tab === 'records') {
    const keys = [];
    for (const [id, m] of Object.entries(MODES)) { if (id === 'zen') continue; if (id === 'waves') { keys.push(['waves', 'Waves Classic'], ['waves:2', 'Waves Gauntlet']); } else if (m.opts) m.opts.forEach(v => keys.push([id + ':' + v, m.label + ' ' + m.fmt(v)])); else keys.push([id, m.label]); }
    let any = false;
    for (const [k, label] of keys) {
      const r = P.rec[k]; if (!r) continue; any = true;
      const d = document.createElement('div'); d.className = 'rec';
      const a = document.createElement('span'); a.textContent = label;
      const b = document.createElement('span'); b.textContent = k.startsWith('waves') ? 'wave ' + r.best : (k.startsWith('sprint') || k.startsWith('study')) ? fmtTime(r.best) : r.best + ' kills';
      const c = document.createElement('span'); c.textContent = Math.round(r.wpm) + ' wpm';
      d.append(a, b, c); el.appendChild(d);
    }
    if (!any) { const p = document.createElement('p'); p.className = 'note'; p.textContent = 'No records yet. Finish a run in any mode.'; el.appendChild(p); }
    const weak = Object.entries(P.keys).filter(([k, v]) => v[0] + v[1] >= 15).map(([k, v]) => [k, v[1] / (v[0] + v[1])]).sort((a, b) => b[1] - a[1]).slice(0, 5).filter(x => x[1] > 0);
    if (weak.length) { const p = document.createElement('p'); p.className = 'note'; p.textContent = 'Weakest keys: ' + weak.map(([k, v]) => k + ' ' + Math.round(v * 100) + '% missed').join('  ·  ') + '. The Drill mob type trains these.'; el.appendChild(p); }
    if (P.hist && P.hist.length) {
      const hh = document.createElement('p'); hh.className = 'note'; hh.textContent = 'Recent runs'; el.appendChild(hh);
      for (const x of P.hist) {
        const d = document.createElement('div'); d.className = 'hist';
        const a = document.createElement('span'); a.textContent = x.m;
        const b = document.createElement('span'); b.textContent = x.wpm + ' wpm';
        const c = document.createElement('span'); c.textContent = x.acc + '%';
        const e = document.createElement('span'); e.textContent = '+' + fmtNum(x.xp) + ' xp';
        d.append(a, b, c, e); el.appendChild(d);
      }
    }
  } else if (tab === 'quests') {
    const qs = questState(); save();
    const h = document.createElement('p'); h.className = 'note'; h.textContent = 'Three new quests every day. Finish all three for a 100 glyph bonus.'; el.appendChild(h);
    for (const id of qs.ids) {
      const q = QPOOL.find(x => x.id === id); if (!q) continue;
      const done = !!qs.done[id], v = Math.min(q.target, Math.floor(qs.prog[id] || 0));
      const d = document.createElement('div'); d.className = 'q' + (done ? ' done' : '');
      const t = document.createElement('div'); t.className = 'qt';
      const a = document.createElement('span'); a.textContent = q.txt(q.target);
      const b = document.createElement('b'); b.textContent = (done ? 'done ' : '') + '◆ ' + q.reward;
      t.append(a, b);
      const bar = document.createElement('div'); bar.className = 'bar'; const i = document.createElement('i'); i.style.width = (v / q.target * 100) + '%'; bar.appendChild(i);
      const sm = document.createElement('small'); sm.textContent = v + ' / ' + q.target;
      d.append(t, bar, sm); el.appendChild(d);
    }
  } else if (tab === 'feats') {
    const n = FEATS.filter(f => P.feats[f.id]).length;
    const h = document.createElement('p'); h.className = 'note'; h.textContent = n + ' of ' + FEATS.length + ' feats earned. Each pays bonus XP once.'; el.appendChild(h);
    for (const f of FEATS) {
      const d = document.createElement('div'); d.className = 'unl' + (P.feats[f.id] ? ' got' : '');
      const b = document.createElement('b'); b.textContent = '+' + f.xp;
      const t = document.createElement('span'); t.textContent = f.name + ' · ' + f.desc;
      d.append(b, t); el.appendChild(d);
    }
  } else {
    const L = curLevel(); let nextMarked = false;
    for (const u of UNLOCKS) {
      const d = document.createElement('div'); d.className = 'unl';
      const got = L >= u.lvl;
      if (got) d.classList.add('got'); else if (!nextMarked) { d.classList.add('next'); nextMarked = true; }
      const b = document.createElement('b'); b.textContent = 'Lv ' + u.lvl;
      const t = document.createElement('span'); t.textContent = u.txt;
      d.append(b, t); el.appendChild(d);
    }
  }
}
function compactLbRow(pos, r) {
  const d = document.createElement('div'); d.className = 'compact-lb-row' + (r.id === UID ? ' me' : '');
  const p = document.createElement('span'); p.className = 'pos'; p.textContent = pos;
  const n = document.createElement('b'); n.textContent = r.name || 'Warden';
  const s = document.createElement('span'); s.textContent = 'Lv ' + (r.level || 1) + ' · ' + fmtNum(r.xp || 0) + ' XP';
  d.append(p, n, s); return d;
}
function renderLauncherLeaderboard() {
  const el = $('#launcherLb'), note = $('#launcherLbNote'); if (!el || !note) return;
  el.textContent = ''; note.textContent = '';
  if (lbState === 'live' && lbRows.length) {
    lbRows.slice(0, 5).forEach((r, i) => el.appendChild(compactLbRow(i + 1, r)));
    if (UID && !lbRows.slice(0, 5).some(r => r.id === UID) && P.xp > 0) note.textContent = 'You are below the top 5. Keep climbing.';
  } else {
    note.textContent = lbState === 'pending' ? 'Connecting to the ladder…' : 'Offline or ladder unavailable. Your local standing is shown in Progress.';
    if (P.xp > 0) el.appendChild(compactLbRow(1, { id: UID, name: P.name || 'You', level: curLevel(), xp: P.xp }));
  }
}
function renderFullLeaderboard() {
  const el = $('#leaderboardFull'); if (!el) return; el.textContent = '';
  if (lbState === 'live' && lbRows.length) {
    lbRows.forEach((r, i) => el.appendChild(ladderRow(i + 1, r.name || 'Warden', r.level || 1, r.xp || 0, r.id === UID, r.words)));
    if (UID && !lbRows.some(r => r.id === UID) && P.xp > 0) {
      const note = document.createElement('p'); note.className = 'note'; note.textContent = 'You are below the top 5. Keep climbing.'; el.appendChild(note);
    }
  } else {
    const note = document.createElement('p'); note.className = 'note'; note.textContent = lbState === 'pending' ? 'Connecting to the ladder…' : 'The shared ladder is unavailable. Your local standing is shown below.';
    el.appendChild(note);
    if (P.xp > 0) el.appendChild(ladderRow(1, P.name || 'You', curLevel(), P.xp, true, lexFound()));
  }
}
function openLeaderboard() {
  renderFullLeaderboard(); $('#leaderboardModal').hidden = false;
}
function ladderRow(pos, name, lvl, xp, me, words) {
  const d = document.createElement('div'); d.className = 'row' + (me ? ' me' : '');
  const a = document.createElement('span'); a.className = 'pos'; a.textContent = pos;
  const b = document.createElement('span'); b.className = 'nm'; b.textContent = name;
  const c = document.createElement('span'); c.className = 'lv'; c.textContent = 'Lv ' + lvl;
  const e = document.createElement('span'); e.className = 'xp'; e.textContent = fmtNum(xp);
  const wd = document.createElement('span'); wd.className = 'wd'; wd.textContent = words != null ? words + ' words' : '';
  d.append(a, b, c, wd, e); return d;
}
let pushing = Promise.resolve();
let lastSessionPayload = null;
function pushScore(sessionPayload) {
  if (!window.wwCloud || P.xp <= 0 || P.admin) return;
  const payload = sessionPayload || {
    name: (P.name || 'Warden').slice(0, 16),
    xp: Math.round(P.xp),
    level: curLevel(),
    bestWpm: Math.round(P.bestWpm),
    bestWave: P.bestWave,
    kills: P.kills,
    words: lexFound()
  };
  pushing = pushing.then(async () => {
    const res = await window.wwCloud.submitSession(payload);
    if (res && Array.isArray(res.leaderboard)) {
      lbRows = res.leaderboard;
      lbState = 'live';
      renderPanel(); renderLauncherLeaderboard();
    }
  }).catch(() => {});
}
async function initCloud() {
  try {
    if (!window.wwCloud) { lbState = 'local'; renderPanel(); renderLauncherLeaderboard(); return; }
    UID = await window.wwCloud.uid();
    const res = await window.wwCloud.fetchLeaderboard(30);
    if (res && Array.isArray(res.rows)) {
      lbRows = res.rows;
      lbState = 'live';
      renderPanel(); renderLauncherLeaderboard();
    } else {
      lbState = 'local';
      renderPanel(); renderLauncherLeaderboard();
    }

  } catch (e) {
    lbState = window.wwDesktop ? 'local' : 'off';
    renderPanel(); renderLauncherLeaderboard();
  }

}

function setupLauncher() {
  const setupCol = $('#menu .cols > .col:first-child');
  const panelCol = $('#menu .cols > .col:last-child');
  if (setupCol) $('#customSetupRoot').appendChild(setupCol);
  if (panelCol) $('#progressRoot').appendChild(panelCol);
  const opt = $('#optSeg2'), keep = $('#keepSeg'), theme = $('#themeSeg'), saveSeg = $('#saveSeg'), sv = $('#svBox');
  if (opt) $('#settingsOptRoot').appendChild(opt);
  if (keep) $('#settingsKeepRoot').appendChild(keep);
  if (theme) $('#settingsThemeRoot').appendChild(theme);
  if (saveSeg) $('#settingsSaveRoot').appendChild(saveSeg);
  if (sv) $('#settingsSvRoot').appendChild(sv);
  $('#customSetupRoot').classList.add('custom-ready');
  $('#menu .cols').hidden = true;
}
function startQuickPlay() {
  const S = P.sel;
  S.mode = 'waves'; S.cat = 'common'; S.diff = 'normal'; S.opt.waves = 1;
  for (const id of Object.keys(S.mut || {})) S.mut[id] = 0;
  save(); startGame();
}
let studySelected = 'study_cisco';
function renderStudyDecks() {
  const el = $('#studyDecks'); if (!el) return; el.textContent = '';
  const decks = [['study_cisco', 'Cisco IOS'], ['study_linux', 'Linux'], ['study_sql', 'SQL'], ['study_git', 'Git'], ['study_py', 'Python'], ['study_cyber', 'Cybersecurity'], ['study_net', 'Networking'], ['study_ee', 'Electrical Engineering'], ['study_mix', 'Mixed']];
  for (const [id, label] of decks) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'study-deck' + (id === studySelected ? ' selected' : '');
    b.dataset.deck = id; b.textContent = label; b.addEventListener('click', () => { studySelected = id; renderStudyDecks(); });
    el.appendChild(b);
  }
}
function configureStudyDeck() {
  P.sel.mode = 'study'; P.sel.deck = studySelected; P.sel.diff = 'normal'; P.sel.opt.study = 20;
  for (const k of Object.keys(P.sel.mut || {})) P.sel.mut[k] = 0;
  save(); setScreen('custom');
}
function startStudyDeck() {
  P.sel.mode = 'study'; P.sel.deck = studySelected; P.sel.diff = 'normal'; P.sel.opt.study = 20;
  for (const k of Object.keys(P.sel.mut || {})) P.sel.mut[k] = 0;
  save(); startGame();
}

/* ───────────── game ───────────── */
const cv = $('#cv'), ctx = cv.getContext('2d');
let CW = 0, CH = 0, SC = 1, DPR = 1, LANES = 5, BASEX = 70, stars = [];
let run = null, last = 0;
const pk = id => (run && run.perk && run.perk[id]) || 0;

function resize() {
  const r = cv.parentElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  DPR = Math.min(2, window.devicePixelRatio || 1);
  CW = r.width; CH = r.height;
  cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  SC = clamp(Math.min(CW / 900, CH / 520), .78, 1.15);
  LANES = CH < 360 ? 3 : 5;
  BASEX = 78 * SC;
  stars = Array.from({ length: 70 }, () => ({ x: Math.random() * CW, y: Math.random() * CH, r: Math.random() * 1.2 + .3, a: Math.random() * .35 + .1 }));
}
window.addEventListener('resize', resize);
const laneY = i => { const pad = 16 * SC, h = (CH - pad * 2) / LANES; return pad + h * (i + .5) + 14 * SC; };
const trackX = x => BASEX + x * (CW - BASEX - 64 * SC);

function maxHearts() { return maxHeartsFor(curLevel()) + perkRank('fortitude'); }
function startGame() {
  ensureAudio(); try { window.focus(); } catch (e) {}
  if (!P.name) { P.name = 'Warden' + (100 + ((Math.random() * 900) | 0)); save(); }
  const S = P.sel, L = curLevel();
  const mode = S.mode, opt = MODES[mode].opts ? (S.opt[mode] || MODES[mode].opts[0]) : 0;
  run = {
    mode, opt, cat: mode === 'study' ? S.deck : S.cat, diff: DIFFS[S.diff], diffId: S.diff, topics: mode === 'study' ? ((S.topics || {})[S.deck] || []).slice() : [], letters: !!S.letters, base: mode === 'study' && !!S.base && studyWords(S.deck, (S.topics || {})[S.deck] || []).filter(isBaseCmd).length >= 6,
    state: 'intro', introT: 1.5, t: 0, clock: 0, activeT: 0,
    mobs: [], beams: [], parts: [], pops: [], target: null,
    hearts: maxHearts(), maxHearts: maxHearts(), nova: L >= NOVA_LVL, novaFx: null, charge: 0,
    xp: 0, kills: 0, correct: 0, wrong: 0, combo: 0, bestCombo: 0, stamps: [],
    wave: 0, queue: [], waveBreak: 0, spawnT: 1, spawned: 0, penalty: 0, leaks: 0,
    shake: 0, flash: 0, pulse: 0, freeze: 0, surge: 0, aegis: false, cd: {}, have: {}, missed: {}, confusions: {}, bosses: 0, elites: 0, perfect: 0, waveErr: 0, used: {}, samples: [], errs: [], sampT: 0, mod: null, bonus: (!DIFFS[S.diff].arcane && S.cat === dailyCat()) ? 1.5 : 1, found: [], discXp: 0, disc: null, glyphs: 0, perk: Object.assign({}, P.perks), mut: { fog: 0, rush: 0, glass: 0, iron: 0, blitz: 0 }, mutMult: 1, mutTxt: '', weakSet: [], graceAt: 0, vig: 0, useCount: 0, cleanWords: 0, resume: 0, banner: null, paused: false, lvlSeen: L, reason: '', endT: 0, shown: false, id: 0
  };
  const mt = [];
  for (const u of MUTS) { const t = mutTier(u.id, L); if (t > 0 && !(u.wavesOnly && mode !== 'waves')) { run.mut[u.id] = t; run.mutMult *= u.mults[t - 1]; mt.push(u.label + ' ' + ROMAN[t]); } }
  run.mutTxt = mt.join(', ');
  if (run.mut.glass) { run.hearts = run.maxHearts = [0, 3, 2, 1][run.mut.glass]; }
  for (const [id, a] of Object.entries(ABILS)) if (L >= a.lvl && !(run.mut.iron >= 2)) { run.have[id] = true; run.cd[id] = 0; }
  if (run.mut.iron === 1 || run.mut.iron === 3) run.nova = false;
  buildBar();
  banner(mode === 'study' ? 'Study session' : 'Defend the keep', (mode === 'study' ? CATS[S.deck].name : DIFFS[S.diff].arcane ? 'Arcane lexicon' : CATS[S.cat].name) + ' · ' + MODES[mode].label, 1.5);
  $('#results').hidden = true; $('#pause').hidden = true;
  setScreen('game');
  resize(); renderHearts(); hud(true);
  document.fonts && document.fonts.load('700 18px "JetBrains Mono"');
  if (COARSE) $('#kb').focus();
}
function setScreen(s) {
  screen = s;
  const ids = ['menu', 'game', 'book', 'forge', 'session', 'custom', 'study', 'progress', 'settings'];
  ids.forEach(id => $('#' + id).hidden = id !== s);
  if (s === 'menu') { renderMenu(); renderPanel(); renderLauncherLeaderboard(); }
  if (s === 'book') { renderBook(); $('#book').scrollTop = 0; }
  if (s === 'forge') { renderForge(); $('#forge').scrollTop = 0; }
  if (s === 'session') { sRun = null; sHome(); $('#session').scrollTop = 0; }
  if (s === 'custom') { renderSetup(); $('#custom').scrollTop = 0; }
  if (s === 'study') { $('#study').scrollTop = 0; }
  if (s === 'progress') { renderPanel(); $('#progress').scrollTop = 0; }
  if (s === 'settings') { renderOptions(); renderSave(); $('#settings').scrollTop = 0; }
}
function banner(txt, sub, dur = 1.8) { run.banner = { txt, sub, t: 0, dur }; }

/* difficulty curve */
function curve() {
  const r = run, df = r.diff;
  let speed, d, interval;
  if (r.mode === 'waves') { const w = r.wave; speed = Math.min(.2, .07 + w * .0045); d = clamp((w - 1) / 14, 0, 1); interval = clamp(2.4 - w * .1, .8, 2.4);
    if (r.mod === 'swift') speed *= 1.3; if (r.mod === 'horde') interval *= .7; if (r.mod === 'heavy') d = Math.min(1, d + .3); }
  else if (r.mode === 'timed') { d = clamp(r.clock / 75, 0, 1); speed = .08 + .07 * d; interval = 1.7 - 1.1 * d; }
  else if (r.mode === 'study') { d = .5; speed = .034; interval = 2.4; }
  else if (r.mode === 'sprint') { d = clamp(r.spawned / r.opt, 0, 1) * .8; speed = .09 + .05 * d; interval = 1.2 - .4 * d; }
  else { d = .35; speed = .06; interval = 1.9; }
  return { speed: speed * df.speed * [1, 1.15, 1.25, 1.4][r.mut.rush || 0], d, interval: interval * df.spawn * [1, .85, .7, .55][r.mut.blitz || 0] };
}
function pickStudy() {
  const r = run, all = charPool(studyPool(r.cat, r.topics, r.base)), id = r.diffId;
  const f = id === 'beginner' ? w => STUDY_BASICS.has(w) : id === 'easy' ? w => w.length <= 14 : id === 'normal' ? w => w.length >= 8 && w.length <= 32 : id === 'hard' ? w => w.length >= 16 : id === 'insane' ? w => w.length >= 22 : w => w.length >= 30;
  let cand = all.filter(f);
  if (cand.length < 6) cand = all.filter(w => id === 'easy' ? w.length <= 22 : id === 'arcane' || id === 'insane' ? w.length >= 16 : w.length >= 10);
  if (cand.length < 4) cand = all;
  const used = new Set(r.mobs.map(m => m.word[0].toLowerCase())), on = new Set(r.mobs.map(m => m.word));
  r.recent = r.recent || [];
  let pool = cand.filter(w => !on.has(w) && !r.recent.includes(w) && !used.has(w[0].toLowerCase()));
  if (!pool.length) pool = cand.filter(w => !on.has(w) && !used.has(w[0].toLowerCase()));
  if (!pool.length) pool = cand.filter(w => !on.has(w));
  if (!pool.length) pool = cand;
  const wk = pool.filter(w => P.weak && P.weak[w] > 0);
  if (wk.length && Math.random() < .4) pool = wk;
  const fresh = pool.filter(w => !(P.lex[w] && P.lex[w][1] > 0));
  if (fresh.length && Math.random() < .65) pool = fresh;
  const w = pick(pool); r.recent.push(w); if (r.recent.length > Math.min(14, cand.length >> 1)) r.recent.shift();
  return w;
}
function pickWord(d) {
  if (run.mode === 'study') return pickStudy();
  const arc = run.diff.arcane, words = charPool(arc ? ARCANE : CATS[run.cat].words);
  const hi = arc ? Math.round(7 + d * 11) : Math.round(4 + d * 8), lo = arc ? Math.max(5, hi - 5) : Math.max(3, hi - 4);
  let cand = words.filter(w => w.length >= lo && w.length <= hi);
  if (cand.length < 6) cand = words.filter(w => w.length <= Math.max(hi, arc ? 9 : 6));
  const used = new Set(run.mobs.map(m => m.word[0].toLowerCase()));
  if (!arc && run.cat === 'drill') {
    const pool = [];
    for (let i = 0; i < 16 && pool.length < 6; i++) { const w = pick(cand); if (!used.has(w[0].toLowerCase()) && !run.mobs.some(m => m.word === w) && !pool.includes(w)) pool.push(w); }
    if (!pool.length) return pick(cand);
    const weak = w => { let sum = 0; for (const ch of w) { const v = P.keys[ch]; sum += v ? (v[1] + .3) / (v[0] + v[1] + 3) : .1; } return sum / w.length + Math.random() * .02; };
    return pool.map(w => [weak(w), w]).sort((a, b) => b[0] - a[0])[0][1];
  }
  for (let i = 0; i < 24; i++) {
    const w = pick(cand);
    if (!used.has(w[0].toLowerCase()) && !run.mobs.some(m => m.word === w)) return w;
  }
  return pick(cand);
}
function pickBoss() {
  const arc = run.diff.arcane, pool = charPool(arc ? ARCANE : CATS[run.cat].words).filter(w => w.length >= 4 && w.length <= (arc ? 10 : 8));
  const n = run.wave >= 15 ? 3 : 2, parts = [];
  while (parts.length < n) { const w = pick(pool); if (!parts.includes(w)) parts.push(w); }
  return parts.join(' ');
}
function spawnMob(boss, x0) {
  const r = run, c = curve();
  const word = boss ? pickBoss() : pickWord(c.d);
  const len = word.length;
  let type = 'boss';
  if (!boss) type = len <= 4 ? (Math.random() < .35 ? 'bat' : 'slime') : len <= 6 ? (Math.random() < .5 ? 'goblin' : 'wraith') : 'brute';
  const T = TYPES[type];
  const free = [];
  for (let i = 0; i < LANES; i++) if (!r.mobs.some(m => m.lane === i && m.x > .8)) free.push(i);
  const lane = pick(free.length ? free : [...Array(LANES).keys()]);
  let elite = false, reward = null;
  if (!boss && (r.wave >= 2 || r.mode !== 'waves') && Math.random() < .08 + .02 * pk('lucky')) {
    elite = true; const opts = ['xp']; if (r.nova) opts.push('charge'); if (Object.keys(r.have).length) opts.push('cd'); reward = pick(opts); if (Math.random() < .25) reward = 'gold';
  }
  r.mobs.push({ id: ++r.id, word, type, boss: !!boss, elite, reward, lane, x: x0 === undefined ? 1.02 : x0, speed: c.speed * T.speed * rnd(.93, 1.07) * (elite ? 1.12 : 1), r: T.r, color: T.color, prog: 0, phase: Math.random() * 6, hit: 0, err: 0, slowT: 0, slowF: 0 });
  r.spawned++; markSeen(word);
  if (boss) sfx.boss();
}

function startWave() {
  const r = run; r.wave++;
  const w = r.wave;
  r.mod = (w >= 2 && w % 5 !== 0 && Math.random() < .5) ? pick(['swift', 'horde', 'heavy']) : null;
  r.waveErr = 0;
  let n = Math.min(40, 5 + w * 2); if (r.mod === 'horde') n = Math.min(52, Math.round(n * 1.5));
  if (r.opt === 2) { n = Math.min(6, 1 + Math.ceil(w / 2)); r.mod = null; }
  const q = Array(n).fill(0).map(() => (r.opt === 2 ? { boss: true } : {}));
  if (r.opt !== 2 && w % 5 === 0) { q.splice(Math.floor(n / 3), 0, { boss: true }); }
  r.queue = q; r.spawnT = .8;
  banner('Wave ' + w, r.opt === 2 ? n + (n > 1 ? ' bosses' : ' boss') + ' approach' : w % 5 === 0 ? 'A boss approaches' : r.mod ? MODS[r.mod] : n + ' mobs incoming', 1.8);
  sfx.wave();
}
function clearWave() {
  const r = run, bonus = Math.round(20 * r.wave * r.diff.xp * r.bonus * (1 + .08 * pk('greed')) * r.mutMult);
  if (r.waveErr === 0) { r.perfect++; r.pops.push({ x: CW / 2, y: CH * .5 + 60 * SC, txt: 'FLAWLESS', life: 1.4, max: 1.4, color: '#6ff2c5' }); }
  r.xp += bonus; r.glyphs += (5 + 2 * r.wave) * (r.opt === 2 ? 2 : 1) * (1 + .1 * pk('prospector')) * r.mutMult; checkLevel();
  let sub = '+' + bonus + ' xp';
  if (r.wave % 3 === 0 && r.hearts < r.maxHearts) { r.hearts++; renderHearts(); sub += ' · +1 heart'; }
  banner('Wave ' + r.wave + ' cleared', sub, 2.2);
  r.waveBreak = 2.8;
}

function comboMult() { const c = run.combo * (1 + .1 * pk('momentum')); return c >= 300 ? 3 : c >= 150 ? 2.5 : c >= 80 ? 2 : c >= 40 ? 1.5 : c >= 15 ? 1.25 : 1; }
function checkLevel() {
  const L = levelFor(P.xp + Math.round(run.xp)).level;
  if (L > run.lvlSeen) { run.lvlSeen = L; banner('Level ' + L, rankFor(L) + ' · +' + 25 * L + ' glyphs', 2); sfx.level(); }
}

/* abilities */
let barEls = {};
function buildBar() {
  const bar = $('#abilbar'); bar.textContent = ''; barEls = {};
  const add = (id, label, sym) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ab'; b.setAttribute('aria-label', label);
    const k = document.createElement('span'); k.className = 'k'; k.textContent = sym;
    const n = document.createElement('span'); n.textContent = label;
    const i = document.createElement('i'); b.append(k, n, i);
    b.addEventListener('pointerdown', e => { e.preventDefault(); useAbility(id); });
    bar.appendChild(b); barEls[id] = { b, i, key: '' };
  };
  if (run.nova) add('nova', 'Nova', '↵');
  for (const [id, a] of Object.entries(ABILS)) if (run.have[id]) add(id, a.label, a.sym);
  const sp = document.createElement('span'); sp.className = 'sp'; bar.appendChild(sp);
  const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'ab plain';
  const k = document.createElement('span'); k.className = 'k'; k.textContent = 'esc';
  const n = document.createElement('span'); n.textContent = 'Pause'; pb.append(k, n);
  pb.addEventListener('pointerdown', e => { e.preventDefault(); setPaused(true); });
  bar.appendChild(pb);
}
function updateBar() {
  const r = run;
  for (const id in barEls) {
    const e = barEls[id]; let p, cls;
    if (id === 'nova') { p = r.charge; cls = p >= 1 ? 'ab ready' : 'ab'; }
    else {
      const a = ABILS[id], cd = r.cd[id]; p = 1 - cd / a.cd;
      const active = (id === 'frost' && r.freeze > 0) || (id === 'surge' && r.surge > 0) || (id === 'aegis' && r.aegis);
      const blocked = id === 'mend' && (r.mode !== 'waves' || r.hearts >= r.maxHearts);
      cls = active ? 'ab on' : blocked ? 'ab off' : cd <= 0 ? 'ab ready' : 'ab';
    }
    const key = cls + '|' + p.toFixed(2);
    if (e.key !== key) { e.key = key; e.b.className = cls; e.i.style.setProperty('--p', clamp(p, 0, 1).toFixed(3)); }
  }
}
function useAbility(id) {
  const r = run;
  if (!r || r.paused || r.state !== 'play') return;
  if (id === 'nova') { fireNova(); return; }
  const a = ABILS[id];
  if (!a || !r.have[id] || r.cd[id] > 0) return;
  const cx = CW / 2 + BASEX / 2, cy = CH * .5 + 30 * r.pops.filter(q => q.max === 1.1).length;
  if (id === 'frost') { r.freeze = a.dur; r.pops.push({ x: cx, y: cy, txt: 'FROST', life: 1.1, max: 1.1, color: '#6cc4ff' }); tone(900, .4, 'sine', .05, .3); tone(1400, .3, 'triangle', .03, .5, .05); }
  else if (id === 'mend') {
    if (r.mode !== 'waves' || r.hearts >= r.maxHearts) return;
    r.hearts++; renderHearts(); r.pops.push({ x: cx, y: cy, txt: '+1 HEART', life: 1.1, max: 1.1, color: '#ff6a7f' }); sfx.level();
  }
  else if (id === 'surge') { r.surge = a.dur; r.pops.push({ x: cx, y: cy, txt: 'DOUBLE XP', life: 1.1, max: 1.1, color: '#f6bd45' }); tone(440, .3, 'sawtooth', .04, 2); }
  else if (id === 'aegis') { if (r.aegis) return; r.aegis = true; r.pops.push({ x: cx, y: cy, txt: 'AEGIS', life: 1.1, max: 1.1, color: '#6cc4ff' }); tone(300, .4, 'triangle', .05, 2); }
  r.cd[id] = a.cd * (1 - .06 * pk('haste')); r.used[id] = 1; r.useCount++;
}

/* typing */
const studySourceDeck = word => {
  if (!run || run.mode !== 'study' || run.cat !== 'study_mix') return run ? run.cat : '';
  for (const [id, d] of Object.entries(STUDY_DECKS)) if (id !== 'study_mix' && d.items.some(i => i.w === word)) return id;
  return '';
};
const eq = (a, b, word = '') => window.WordwardenInput
  ? window.WordwardenInput.matches(a, b, window.WordwardenInput.strictFor(run && run.mode, run && run.cat, word, LEX[word] && LEX[word].pos, studySourceDeck(word)))
  : (a === b || (/[a-z]/i.test(a) && a.toLowerCase() === b.toLowerCase()));
function onChar(ch) {
  const r = run;
  if (!r || r.paused || r.state !== 'play' || r.resume > 0) return;
  let t = r.target;
  if (!t) {
    let best = null;
    for (const m of r.mobs) if (eq(m.word[0], ch, m.word) && (!best || m.x < best.x)) best = m;
    if (!best) { miss(null, ch); return; }
    r.target = t = best; t.prog = 0;
  }
  if (eq(t.word[t.prog], ch, t.word)) hit(t); else miss(t, ch);
}
function hit(t) {
  const r = run;
  t.prog++; r.correct++; r.combo++; r.bestCombo = Math.max(r.bestCombo, r.combo);
  r.stamps.push(r.clock); while (r.stamps.length && r.stamps[0] < r.clock - 10) r.stamps.shift();
  t.hit = .09; r.pulse = 1;
  const kc = t.word[t.prog - 1].toLowerCase(); if (/[a-z]/.test(kc)) { const ks = P.keys[kc] || (P.keys[kc] = [0, 0]); ks[0]++; }
  t.x = Math.min(1.05, t.x + (t.boss ? .003 : .007) * (1 + .25 * pk('shove')));
  if (pk('chill')) { const cap = .2 + .08 * pk('chill'); t.slowF = Math.min(cap, (t.slowT > 0 ? t.slowF : 0) + .04 * pk('chill')); t.slowT = 1.5; }
  r.beams.push({ m: t, life: .14 });
  sfx.key(r.combo);
  if (t.prog >= t.word.length) kill(t, false);
}
function miss(t, actualCh) {
  const r = run;
  r.wrong++; r.waveErr++; r.errs.push(r.clock);
  if (pk('mercy') && r.combo > 0 && r.clock >= r.graceAt) { r.graceAt = r.clock + Math.max(8, 36 - 6 * pk('mercy')); r.pops.push({ x: CW / 2, y: CH * .5 + 60 * SC, txt: 'SECOND WIND', life: 1, max: 1, color: '#6cc4ff' }); }
  else { r.combo = 0; r.shake = Math.max(r.shake, .5); }
  if (t) {
    t.flaw = true;
    if (r.mode === 'study' && !r.weakSet.includes(t.word)) { r.weakSet.push(t.word); P.weak[t.word] = (P.weak[t.word] || 0) + 1; }
    t.err = .3;
    const ch = t.word[t.prog];
    if (ch) {
      const k = ch === ' ' ? 'space' : ch.toLowerCase();
      r.missed[k] = (r.missed[k] || 0) + 1;
      if (actualCh) {
        const act = actualCh === ' ' ? 'space' : String(actualCh).toLowerCase();
        const pair = k + '->' + act;
        r.confusions[pair] = (r.confusions[pair] || 0) + 1;
      }
      if (/[a-z]/.test(k)) { const ks = P.keys[k] || (P.keys[k] = [0, 0]); ks[1]++; }
    }
  }
  sfx.miss();
}
function kill(m, byNova) {
  const r = run, T = TYPES[m.type];
  const clean = !m.flaw && !byNova && m.word.length >= 3;
  const gain = Math.max(1, Math.round((r.mode === 'study' ? Math.min(m.word.length, 14) : m.word.length) * 2 * T.xp * (clean ? 1.25 : 1) * (byNova ? .5 : comboMult()) * r.diff.xp * (r.mode === 'zen' ? .5 : 1) * (r.surge > 0 ? 2 : 1) * (m.elite ? 2 : 1) * r.bonus * (1 + .08 * pk('greed')) * r.mutMult));
  r.xp += gain; r.kills++;
  r.glyphs += ((m.boss ? 15 + 5 * pk('bounty') : m.elite ? 4 : 1) + (m.word.length >= 8 ? 1 : 0)) * (1 + .1 * pk('prospector')) * r.mutMult * (r.diff.arcane ? 1.5 : 1);
  r.vig++;
  if (r.mode === 'study' && !m.flaw && P.weak && P.weak[m.word]) { P.weak[m.word]--; if (P.weak[m.word] <= 0) delete P.weak[m.word]; }
  if (clean) { r.cleanWords++; r.glyphs += .5; if (r.cleanWords % 10 === 0) r.pops.push({ x: trackX(m.x), y: laneY(m.lane) - m.r * SC - 130 * SC, txt: r.cleanWords + ' CLEAN WORDS', life: 1.1, max: 1.1, color: '#6ff2c5' }); }
  if (pk('vigor') && r.mode === 'waves' && r.vig >= 60 - 8 * pk('vigor') && r.hearts < r.maxHearts) { r.vig = 0; r.hearts++; renderHearts(); r.pops.push({ x: CW / 2, y: CH * .5 + 90 * SC, txt: 'VIGOR +1 HEART', life: 1.1, max: 1.1, color: '#ff6a7f' }); }
  const lx = markPopped(m.word);
  if (lx.fresh.length) {
    for (const w of lx.fresh) { r.found.push(w); const b = Math.round((ARCSET.has(w) ? 8 : 4) * (1 + .5 * pk('scholar'))); r.xp += b; r.discXp += b; r.glyphs += 2 + pk('scholar'); }
    r.disc = { word: lx.fresh[0], n: lx.fresh.length, t: 0 };
    r.pops.push({ x: trackX(m.x), y: laneY(m.lane) - m.r * SC - 80 * SC, txt: '✦ NEW WORD', life: 1.3, max: 1.3, color: '#6ff2c5' }); sfx.disc();
  }
  if (lx.mastered.length) r.pops.push({ x: trackX(m.x), y: laneY(m.lane) - m.r * SC - 104 * SC, txt: '★ MASTERED ' + lx.mastered[0], life: 1.5, max: 1.5, color: '#f6bd45' });
  if (!byNova) r.charge = Math.min(1, r.charge + (m.boss ? .5 : .1) * (1 + .15 * pk('overcharge')));
  if (m.boss) r.bosses++;
  if (m.elite) {
    r.elites++; let txt = 'DOUBLE XP 5s';
    if (m.reward === 'charge') { r.charge = Math.min(1, r.charge + .5); txt = 'NOVA +50%'; }
    else if (m.reward === 'cd') { for (const k in r.cd) r.cd[k] = Math.max(0, r.cd[k] - 10); txt = 'COOLDOWNS -10s'; }
    else if (m.reward === 'gold') { const g = 8 + 2 * r.wave; r.glyphs += g * (1 + .1 * pk('prospector')); txt = '+' + g + ' GLYPHS'; r.golds = (r.golds || 0) + 1; }
    else r.surge = Math.max(r.surge, 5);
    r.pops.push({ x: trackX(m.x), y: laneY(m.lane) - m.r * SC - 56 * SC, txt: '◆ ' + txt, life: 1.3, max: 1.3, color: '#f6bd45' });
  }
  const y = laneY(m.lane), x = trackX(m.x);
  r.pops.push({ x, y: y - m.r - 30 * SC, txt: '+' + gain, life: .9, max: .9, color: m.boss ? '#f6bd45' : '#ffd978' });
  const n = m.boss ? 40 : 16;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = rnd(60, 240) * SC; r.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(.4, .8), max: .8, color: i % 3 ? m.color : '#fff', size: rnd(2, 4.5) * SC }); }
  r.mobs.splice(r.mobs.indexOf(m), 1);
  if (r.target === m) r.target = null;
  if (m.boss) { r.shake = 1; if (r.hearts < r.maxHearts && r.mode === 'waves' && r.opt !== 2) { r.hearts++; renderHearts(); } }
  sfx.kill(); checkLevel();
  if ((r.mode === 'sprint' || r.mode === 'study') && r.kills >= r.opt) endRun('done');
}
function fireNova() {
  const r = run;
  if (!r || r.paused || r.state !== 'play' || !r.nova || r.charge < 1) return;
  r.charge = 0; r.used.nova = 1; r.useCount++; r.novaFx = { t: 0 }; r.shake = 1; sfx.nova();
  for (const m of [...r.mobs]) { if (m.boss) m.x = Math.min(1.05, m.x + .25); else kill(m, true); }
  r.target = null;
}
function breach(m) {
  const r = run, cost = m.boss ? 3 : 1;
  r.mobs.splice(r.mobs.indexOf(m), 1);
  if (r.target === m) r.target = null;
  if (r.aegis) {
    r.aegis = false; r.shake = .4; sfx.nova();
    r.pops.push({ x: trackX(0) + 40 * SC, y: laneY(m.lane), txt: 'BLOCKED', life: 1, max: 1, color: '#6cc4ff' });
    return;
  }
  r.combo = 0; r.flash = 1; r.shake = 1; r.leaks++; sfx.breach();
  if (r.mode === 'waves') { r.hearts = Math.max(0, r.hearts - cost); renderHearts(); if (r.hearts <= 0) endRun('dead'); }
  else if (r.mode === 'sprint') r.penalty += 3;
  else if (r.mode === 'study') { if (!r.weakSet.includes(m.word)) { r.weakSet.push(m.word); P.weak[m.word] = (P.weak[m.word] || 0) + 1; } r.pops.push({ x: CW / 2, y: CH * .5, txt: 'missed: ' + m.word.slice(0, 28), life: 1.6, max: 1.6, color: '#ff9aa8' }); }
}
function endRun(reason) {
  const r = run; if (r.state === 'ending' || r.state === 'done') return;
  r.state = 'ending'; r.reason = reason; r.endT = 0; r.target = null;
  if (reason === 'dead') banner('The keep has fallen', 'Wave ' + r.wave, 2);
  else if (reason === 'time') banner("Time's up", '', 2);
  else if (reason === 'done') banner('Cleared', '', 2);
}

/* update */
function update(dt) {
  const r = run; r.t += dt;
  r.shake = reduceMotion ? 0 : Math.max(0, r.shake - dt * 3);
  r.flash = reduceMotion ? 0 : Math.max(0, r.flash - dt * 2.2);
  r.pulse = reduceMotion ? 0 : Math.max(0, r.pulse - dt * 5);
  if (r.banner) { r.banner.t += dt; if (r.banner.t > r.banner.dur) r.banner = null; }
  if (r.novaFx) { r.novaFx.t += dt; if (r.novaFx.t > .8) r.novaFx = null; }
  if (r.disc) { r.disc.t += dt; if (r.disc.t > 4.5) r.disc = null; }
  for (let i = r.beams.length - 1; i >= 0; i--) { r.beams[i].life -= dt; if (r.beams[i].life <= 0) r.beams.splice(i, 1); }
  for (let i = r.parts.length - 1; i >= 0; i--) { const p = r.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; if (p.life <= 0) r.parts.splice(i, 1); }
  for (let i = r.pops.length - 1; i >= 0; i--) { const p = r.pops[i]; p.life -= dt; p.y -= 34 * dt; if (p.life <= 0) r.pops.splice(i, 1); }
  for (const m of r.mobs) { m.hit = Math.max(0, m.hit - dt); m.err = Math.max(0, m.err - dt); m.slowT = Math.max(0, m.slowT - dt); }

  if (r.state === 'intro') { r.introT -= dt; if (r.introT <= 0) { r.state = 'play'; if (r.mode === 'waves') startWave(); } return; }
  if (r.state === 'ending') { r.endT += dt; if (r.endT > 1.2 && !r.shown) { r.shown = true; showResults(r.reason); } return; }
  if (r.state !== 'play') return;

  r.clock += dt; if (r.mobs.length) r.activeT += dt;
  r.sampT += dt; if (r.sampT >= 1) { r.sampT -= 1; r.samples.push(r.activeT > 2 ? liveWpm() : 0); }
  r.freeze = Math.max(0, r.freeze - dt); r.surge = Math.max(0, r.surge - dt);
  for (const k in r.cd) r.cd[k] = Math.max(0, r.cd[k] - dt);
  const c = curve();
  if (r.mode === 'waves') {
    if (r.waveBreak > 0) { r.waveBreak -= dt; if (r.waveBreak <= 0) startWave(); }
    else {
      r.spawnT -= dt;
      if (r.queue.length && r.spawnT <= 0) { spawnMob(r.queue.shift().boss); r.spawnT = c.interval * rnd(.8, 1.2); }
      if (!r.queue.length && !r.mobs.length) clearWave();
    }
  } else {
    r.spawnT -= dt;
    const can = r.mode !== 'sprint' || r.spawned < r.opt;
    if (r.spawnT <= 0) {
      if (can && r.mobs.length < (r.mode === 'study' ? 3 : 7)) { spawnMob(false); r.spawnT = c.interval * rnd(.8, 1.25); } else r.spawnT = .3;
    }
  }
  for (let i = r.mobs.length - 1; i >= 0; i--) {
    const m = r.mobs[i]; if (r.freeze <= 0) m.x -= m.speed * (m.slowT > 0 ? 1 - m.slowF : 1) * dt;
    if (m.boss && !m.summoned && m.x < .6 && r.mode === 'waves') {
      m.summoned = true; for (let k = 0; k < 3; k++) spawnMob(false, Math.min(1.02, m.x + .2 + k * .08));
      banner('Reinforcements', 'The boss calls its minions', 1.5); sfx.boss();
    }
    if (m.x <= 0) { breach(m); if (r.state !== 'play') return; }
  }
  if (r.mode === 'timed' && r.clock >= r.opt) endRun('time');
}

/* drawing */
function rr(x, y, w, h, rad) {
  ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad); ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
}
function drawBackdrop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, THEME.top); g.addColorStop(1, THEME.bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  for (const s of stars) { ctx.globalAlpha = s.a * (.7 + .3 * Math.sin(t * 1.5 + s.x)); ctx.fillStyle = '#cdd3ff'; ctx.fillRect(s.x, s.y, s.r, s.r); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(120,130,170,.14)'; ctx.lineWidth = 1; ctx.setLineDash([4, 8]);
  for (let i = 0; i < LANES; i++) { const y = Math.round(laneY(i) + 24 * SC) + .5; ctx.beginPath(); ctx.moveTo(BASEX, y); ctx.lineTo(CW, y); ctx.stroke(); }
  ctx.setLineDash([]);
}
function drawBase(t, danger) {
  const r = run, x = BASEX - 30 * SC, y = CH / 2 + 8 * SC, h = 74 * SC, w = 24 * SC;
  const kc = keepColor();
  const pulse = 1 + Math.sin(t * 2.2) * .05 + r.pulse * .08;
  const gl = ctx.createRadialGradient(x, y, 0, x, y, h * 2.1 * pulse);
  gl.addColorStop(0, danger > 0 ? 'rgba(255,106,127,.35)' : hexA(kc, .26)); gl.addColorStop(1, hexA(kc, 0));
  ctx.fillStyle = gl; ctx.fillRect(0, 0, BASEX + h, CH);
  ctx.fillStyle = THEME.side; ctx.fillRect(0, 0, BASEX - 12 * SC, CH);
  ctx.fillStyle = hexA(kc, .5); ctx.fillRect(BASEX - 13 * SC, 0, 1.5, CH);
  ctx.beginPath(); ctx.moveTo(x, y - h * pulse); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h * pulse); ctx.lineTo(x - w, y); ctx.closePath();
  ctx.fillStyle = danger > 0 ? '#ff8a9a' : kc; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y - h * .7 * pulse); ctx.lineTo(x + w * .45, y); ctx.lineTo(x, y + h * .7 * pulse); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
}
function eyes(dx, dy, rad, gap) { ctx.fillStyle = '#14151c'; ctx.beginPath(); ctx.arc(dx - gap, dy, rad, 0, 6.3); ctx.arc(dx + gap, dy, rad, 0, 6.3); ctx.fill(); }
function drawMob(m, sx, sy, t) {
  const r = m.r * SC, ph = t * 4 + m.phase;
  ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, r * .95, r * .85, r * .2, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = m.hit > 0 ? '#ffffff' : m.color;
  switch (m.type) {
    case 'slime': {
      const sq = 1 + Math.sin(ph) * .07; ctx.scale(1 / sq, sq);
      ctx.beginPath(); ctx.moveTo(-r, r * .8); ctx.bezierCurveTo(-r, -r * 1.2, r, -r * 1.2, r, r * .8); ctx.closePath(); ctx.fill();
      eyes(-r * .1, -r * .1, r * .14, r * .34); break;
    }
    case 'bat': {
      const fl = Math.sin(ph * 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-r * 1.2, -r * (1.3 + fl * .6), -r * 1.9, -r * .1 + fl * r * .2); ctx.quadraticCurveTo(-r * 1.2, r * .1, 0, r * .5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 1.2, -r * (1.3 + fl * .6), r * 1.9, -r * .1 + fl * r * .2); ctx.quadraticCurveTo(r * 1.2, r * .1, 0, r * .5); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, r * .6, r * .75, 0, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * .45, -r * .55); ctx.lineTo(-r * .3, -r * 1.05); ctx.lineTo(-r * .05, -r * .65); ctx.moveTo(r * .45, -r * .55); ctx.lineTo(r * .3, -r * 1.05); ctx.lineTo(r * .05, -r * .65); ctx.fill();
      eyes(0, -r * .1, r * .12, r * .25); break;
    }
    case 'goblin': {
      ctx.beginPath(); ctx.moveTo(-r * .7, -r * .2); ctx.lineTo(-r * 1.5, -r * .75); ctx.lineTo(-r * .6, -r * .7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * .7, -r * .2); ctx.lineTo(r * 1.5, -r * .75); ctx.lineTo(r * .6, -r * .7); ctx.fill();
      rr(-r * .85, -r * .8, r * 1.7, r * 1.7, r * .4); ctx.fill();
      eyes(0, -r * .15, r * .15, r * .34);
      ctx.strokeStyle = '#14151c'; ctx.lineWidth = 2 * SC; ctx.beginPath(); ctx.moveTo(-r * .35, r * .4); ctx.lineTo(0, r * .55); ctx.lineTo(r * .35, r * .4); ctx.stroke(); break;
    }
    case 'wraith': {
      ctx.globalAlpha = .92;
      ctx.beginPath(); ctx.arc(0, -r * .15, r, Math.PI, 0);
      const k = 4, tw = Math.sin(ph) * r * .08;
      ctx.lineTo(r, r * .9);
      for (let i = 0; i < k; i++) { const x0 = r - (i * 2 * r) / k; ctx.lineTo(x0 - r / k, r * .55 + tw); ctx.lineTo(x0 - (2 * r) / k, r * .9); }
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#14151c'; ctx.beginPath(); ctx.ellipse(-r * .36, -r * .2, r * .15, r * .24, 0, 0, 6.3); ctx.ellipse(r * .3, -r * .2, r * .15, r * .24, 0, 0, 6.3); ctx.fill(); break;
    }
    case 'brute': {
      ctx.beginPath(); ctx.moveTo(-r * .8, -r * .8); ctx.lineTo(-r * 1.2, -r * 1.5); ctx.lineTo(-r * .3, -r * .9); ctx.moveTo(r * .8, -r * .8); ctx.lineTo(r * 1.2, -r * 1.5); ctx.lineTo(r * .3, -r * .9); ctx.fill();
      rr(-r, -r * .95, r * 2, r * 1.95, r * .3); ctx.fill();
      ctx.strokeStyle = '#14151c'; ctx.lineWidth = 3 * SC; ctx.beginPath(); ctx.moveTo(-r * .65, -r * .5); ctx.lineTo(-r * .1, -r * .25); ctx.moveTo(r * .65, -r * .5); ctx.lineTo(r * .1, -r * .25); ctx.stroke();
      eyes(0, -r * .05, r * .13, r * .38);
      ctx.fillStyle = '#14151c'; ctx.fillRect(-r * .5, r * .4, r, r * .22); break;
    }
    case 'boss': {
      const glow = ctx.createRadialGradient(0, 0, r * .4, 0, 0, r * 1.7); glow.addColorStop(0, 'rgba(246,189,69,.35)'); glow.addColorStop(1, 'rgba(246,189,69,0)');
      ctx.fillStyle = glow; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4);
      ctx.fillStyle = m.hit > 0 ? '#fff' : m.color;
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = -r * .7 + i * r * .35; ctx.moveTo(x - r * .14, -r * .8); ctx.lineTo(x, -r * (1.3 + (i % 2) * .15)); ctx.lineTo(x + r * .14, -r * .8); } ctx.fill();
      ctx.strokeStyle = 'rgba(20,21,28,.45)'; ctx.lineWidth = 3 * SC; ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, 6.3); ctx.stroke();
      ctx.fillStyle = '#14151c'; ctx.beginPath(); ctx.moveTo(-r * .55, -r * .1); ctx.lineTo(-r * .12, -r * .3); ctx.lineTo(-r * .12, 0); ctx.closePath(); ctx.moveTo(r * .55, -r * .1); ctx.lineTo(r * .12, -r * .3); ctx.lineTo(r * .12, 0); ctx.fill();
      ctx.fillRect(-r * .4, r * .3, r * .8, r * .14); break;
    }
  }
  ctx.restore();
}
function drawLabel(m, sx, sy, t) {
  let fs = Math.round((19 * SC + 2) * P.opt.label); const fam = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace'; ctx.font = '700 ' + fs + 'px ' + fam; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let cw = ctx.measureText('M').width, w = m.word.length * cw + 18 * SC;
  if (w > CW * .72) { fs = Math.max(9, Math.floor(fs * (CW * .72) / w)); ctx.font = '700 ' + fs + 'px ' + fam; cw = ctx.measureText('M').width; w = m.word.length * cw + 18 * SC; }
  const h = fs + 12 * SC;
  const left = clamp(sx - w / 2, 6, CW - 6 - w), top = sy - m.r * SC - h - 8 * SC - (m.type === 'bat' ? 6 * SC : 0);
  const tgt = run.target === m;
  rr(left, top, w, h, 8 * SC);
  ctx.fillStyle = tgt ? 'rgba(20,32,30,.96)' : 'rgba(22,24,34,.88)'; ctx.fill();
  ctx.lineWidth = tgt ? 2 : 1; ctx.strokeStyle = m.err > 0 ? '#ff6a7f' : tgt ? '#6ff2c5' : m.elite ? '#f6bd45' : 'rgba(120,130,170,.35)'; ctx.stroke();
  const tx = left + 9 * SC, ty = top + h / 2 + 1;
  if (!(run.mut.fog && m.x > fogX(run)) && lexKeys(m.word).some(pt => LEX[pt] && !(P.lex[pt] && P.lex[pt][1] > 0))) { ctx.fillStyle = '#6ff2c5'; ctx.beginPath(); ctx.arc(left + w - 3 * SC, top + 3 * SC, 3.5 * SC, 0, 6.3); ctx.fill(); }
  const hide = run.mut.fog && m.x > fogX(run) && !tgt;
  for (let i = 0; i < m.word.length; i++) {
    const ch = m.word[i];
    ctx.fillStyle = tgt && i < m.prog ? '#6ff2c5' : m.err > 0 && tgt ? '#ff9aa8' : tgt ? '#ffffff' : m.elite ? '#f6d98a' : '#a9aecb';
    if (ch !== ' ') ctx.fillText(hide ? '•' : ch, tx + i * cw, ty);
  }
  if (tgt && m.prog < m.word.length) {
    const on = reduceMotion || Math.sin(t * 9) > -.3;
    if (on) { ctx.fillStyle = '#6ff2c5'; ctx.fillRect(tx + m.prog * cw, top + h - 7 * SC, cw, 2.5); }
  } else if (!tgt && run.target == null) {
    ctx.fillStyle = 'rgba(111,242,197,.0)';
  }
}
function wrapText(text, maxW, maxLines) {
  const words = text.split(' '), lines = []; let cur = '';
  for (let i = 0; i < words.length; i++) {
    const t = cur ? cur + ' ' + words[i] : words[i];
    if (ctx.measureText(t).width > maxW && cur) {
      if (lines.length === maxLines - 1) { cur += '…'; break; }
      lines.push(cur); cur = words[i];
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function capText() {
  const r = run;
  if (r.disc) {
    const e = LEX[r.disc.word];
    if (e && e.where) return { tag: 'NEW', head: posName(e.pos) + ' · ' + e.where, body: e.def + (e.ex ? '   e.g. ' + e.ex : ''), gold: true, lines: 3 };
    return { tag: 'NEW WORD', head: r.disc.word + (e ? ' · ' + posName(e.pos) : '') + (r.disc.n > 1 ? '  +' + (r.disc.n - 1) + ' more' : ''), body: e ? e.def : '', gold: true };
  }
  if (r.target && P.opt.hints && !(r.mut.fog && r.target.x > fogX(r))) {
    const whole = LEX[r.target.word];
    if (whole) { const isNew = !(P.lex[r.target.word] && P.lex[r.target.word][1] > 0); return { tag: isNew ? 'NEW' : '', head: posName(whole.pos) + ' · ' + whole.where, body: whole.def, gold: isNew }; }
    const parts = r.target.word.split(' '); let acc = 0, part = parts[0];
    for (const pt of parts) { part = pt; if (r.target.prog <= acc + pt.length) break; acc += pt.length + 1; }
    const e = LEX[part];
    if (e) { const isNew = !(P.lex[part] && P.lex[part][1] > 0); return { tag: isNew ? 'NEW' : '', head: part + ' · ' + posName(e.pos), body: e.def, gold: isNew }; }
  }
  if (P.runs === 0 && r.kills < 3 && r.state === 'play') return { tag: '', head: 'Type the word above a mob to blast it', body: 'A wrong key breaks your combo. Tab cycles targets.', gold: false };
  return null;
}
let capCache = { key: '', lines: [] };
function drawCaption() {
  const c = capText(); if (!c) return;
  const maxW = Math.min(CW - BASEX - 36 * SC, 640), fs = Math.round(13 * SC + 2);
  ctx.font = '500 ' + fs + 'px "Bricolage Grotesque",system-ui,sans-serif';
  const key = c.head + '|' + c.body + '|' + Math.round(maxW) + '|' + fs;
  if (capCache.key !== key) capCache = { key, lines: wrapText(c.body, maxW - 24 * SC, c.lines || 2) };
  const lines = capCache.lines, lh = fs + 5, h = lh * (lines.length + 1) + 16 * SC;
  const x = BASEX + (CW - BASEX - maxW) / 2, y = CH - h - 12 * SC;
  rr(x, y, maxW, h, 10 * SC); ctx.fillStyle = 'rgba(16,17,24,.9)'; ctx.fill();
  ctx.strokeStyle = c.gold ? 'rgba(246,189,69,.7)' : 'rgba(120,130,170,.28)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const y0 = y + 8 * SC + lh / 2; let hx = x + 12 * SC;
  ctx.font = '700 ' + fs + 'px "JetBrains Mono",monospace';
  if (c.tag) { const tg = '✦ ' + c.tag + '  '; ctx.fillStyle = '#f6bd45'; ctx.fillText(tg, hx, y0); hx += ctx.measureText(tg).width; }
  ctx.fillStyle = '#d9dcea'; ctx.fillText(c.head, hx, y0);
  ctx.font = '500 ' + fs + 'px "Bricolage Grotesque",system-ui,sans-serif'; ctx.fillStyle = '#aeb3cc';
  lines.forEach((ln, i) => ctx.fillText(ln, x + 12 * SC, y0 + lh * (i + 1)));
}
function draw() {
  const r = run, t = r.t;
  ctx.save();
  if (r.shake > 0 && !reduceMotion && P.opt.shake) ctx.translate(rnd(-1, 1) * r.shake * 5, rnd(-1, 1) * r.shake * 5);
  drawBackdrop(t);
  let danger = 0;
  for (const m of r.mobs) if (m.x < .14) danger = 1;
  drawBase(t, danger);
  if (danger) { const g = ctx.createLinearGradient(BASEX, 0, BASEX + 140 * SC, 0); g.addColorStop(0, 'rgba(255,106,127,.2)'); g.addColorStop(1, 'rgba(255,106,127,0)'); ctx.fillStyle = g; ctx.fillRect(BASEX, 0, 140 * SC, CH); }
  // beams
  const by = CH / 2 + 8 * SC;
  for (const b of r.beams) {
    if (!r.mobs.includes(b.m)) { if (b.life > .05) b.life = .05; }
    const mx = trackX(b.m.x), my = laneY(b.m.lane);
    ctx.globalAlpha = clamp(b.life / .14, 0, 1) * .8; ctx.strokeStyle = keepColor(); ctx.lineWidth = 2.5 * SC;
    ctx.beginPath(); ctx.moveTo(BASEX - 20 * SC, by); ctx.lineTo(mx, my); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawCaption(t);
  // mobs (far lanes first)
  const sorted = [...r.mobs].sort((a, b) => a.lane - b.lane);
  const pos = new Map();
  for (const m of sorted) {
    const sx = trackX(m.x); let sy = laneY(m.lane) + Math.sin(t * 3 + m.phase) * (m.type === 'bat' ? 7 : m.type === 'wraith' ? 5 : 2) * SC;
    pos.set(m, [sx, sy]); drawMob(m, sx, sy, t);
    if (m.reward === 'gold') { ctx.strokeStyle = 'rgba(246,189,69,' + (.55 + .35 * Math.sin(t * 6)) + ')'; ctx.lineWidth = 2.5 * SC; ctx.beginPath(); ctx.arc(sx, sy, m.r * SC * 1.35, 0, 6.3); ctx.stroke(); }
    if (m.slowT > 0) { ctx.fillStyle = 'rgba(108,196,255,' + (.12 + m.slowF * .5) + ')'; ctx.strokeStyle = 'rgba(160,220,255,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, m.r * SC * 1.1, 0, 6.3); ctx.fill(); ctx.stroke(); }
    if (m.elite) { ctx.strokeStyle = 'rgba(246,189,69,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, m.r * SC * 1.25 + Math.sin(t * 5) * 2, 0, 6.3); ctx.stroke(); }
    if (r.target === m) {
      ctx.strokeStyle = 'rgba(111,242,197,.95)'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
      ctx.beginPath(); ctx.arc(sx, sy, m.r * SC * 1.55, t * 2, t * 2 + 6.2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#6ff2c5'; ctx.beginPath(); ctx.moveTo(sx, sy - m.r * SC * 1.85); ctx.lineTo(sx - 7 * SC, sy - m.r * SC * 2.15); ctx.lineTo(sx + 7 * SC, sy - m.r * SC * 2.15); ctx.closePath(); ctx.fill();
    }
  }
  for (const m of sorted) if (m !== r.target) { const p = pos.get(m); drawLabel(m, p[0], p[1], t); }
  if (r.target && pos.has(r.target)) { const p = pos.get(r.target); drawLabel(r.target, p[0], p[1], t); }
  // particles & pops
  for (const p of r.parts) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const p of r.pops) { ctx.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1); ctx.fillStyle = p.color; ctx.font = '700 ' + Math.round(15 * SC + 2) + 'px "JetBrains Mono",monospace'; ctx.fillText(p.txt, p.x, p.y); }
  ctx.globalAlpha = 1;
  if (r.novaFx) { const k = r.novaFx.t / .8; ctx.strokeStyle = hexA(keepColor(), 1 - k); ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(BASEX - 30 * SC, by, k * CW * 1.1, 0, 6.3); ctx.stroke(); }
  // combo
  if (r.combo >= 5 && r.state === 'play') {
    const sz = (22 + r.pulse * 5) * SC + 4; ctx.font = '800 ' + sz + 'px "Bricolage Grotesque",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(217,220,234,' + (.35 + r.pulse * .3) + ')';
    ctx.fillText(r.combo + ' combo' + (comboMult() > 1 ? '  ×' + comboMult() : ''), CW / 2, 30 * SC);
  }
  if (r.freeze > 0) { ctx.fillStyle = 'rgba(108,196,255,' + (.07 + .03 * Math.sin(t * 6)) + ')'; ctx.fillRect(0, 0, CW, CH); }
  if (r.surge > 0) { ctx.strokeStyle = 'rgba(246,189,69,' + (.35 + .2 * Math.sin(t * 8)) + ')'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, CW - 4, CH - 4); }
  if (r.aegis) { ctx.strokeStyle = 'rgba(108,196,255,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(BASEX - 30 * SC, by, 92 * SC + Math.sin(t * 3) * 3, -1.2, 1.2); ctx.stroke(); }
  // banner
  if (r.banner) {
    const b = r.banner, k = b.t / b.dur, a = k < .15 ? k / .15 : k > .75 ? (1 - k) / .25 : 1;
    ctx.globalAlpha = clamp(a, 0, 1); ctx.textAlign = 'center';
    ctx.fillStyle = '#d9dcea'; ctx.font = '800 ' + Math.round(40 * SC + 6) + 'px "Bricolage Grotesque",system-ui,sans-serif'; ctx.fillText(b.txt, CW / 2 + BASEX / 2, CH * .36 - (1 - a) * 10);
    if (b.sub) { ctx.fillStyle = '#6c7391'; ctx.font = '600 ' + Math.round(13 * SC + 2) + 'px "JetBrains Mono",monospace'; ctx.fillText(b.sub, CW / 2 + BASEX / 2, CH * .36 + 34 * SC); }
    ctx.globalAlpha = 1;
  }
  if (r.mode === 'waves' && r.hearts === 1 && r.state === 'play') {
    const g = ctx.createRadialGradient(CW / 2, CH / 2, Math.min(CW, CH) * .35, CW / 2, CH / 2, Math.max(CW, CH) * .7);
    g.addColorStop(0, 'rgba(255,106,127,0)'); g.addColorStop(1, 'rgba(255,106,127,' + (.16 + .1 * Math.sin(t * 5)) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
  }
  if (r.resume > 0) {
    ctx.fillStyle = 'rgba(20,21,28,.55)'; ctx.fillRect(0, 0, CW, CH);
    ctx.textAlign = 'center'; ctx.fillStyle = '#d9dcea'; ctx.font = '800 ' + Math.round(84 * SC + 10) + 'px "Bricolage Grotesque",system-ui,sans-serif'; ctx.fillText(Math.ceil(r.resume), CW / 2 + BASEX / 2, CH * .52);
    ctx.fillStyle = '#6c7391'; ctx.font = '600 ' + Math.round(13 * SC + 2) + 'px "JetBrains Mono",monospace'; ctx.fillText('get ready', CW / 2 + BASEX / 2, CH * .52 + 34 * SC);
  }
  ctx.restore();
  if (r.flash > 0) { ctx.fillStyle = 'rgba(255,106,127,' + (r.flash * .22) + ')'; ctx.fillRect(0, 0, CW, CH); }
}

/* HUD */
let hc = {};
function setTxt(id, v) { if (hc[id] !== v) { hc[id] = v; $('#' + id).textContent = v; } }
function liveWpm() {
  const r = run, win = Math.min(8, Math.max(2, r.activeT));
  const n = r.stamps.filter(s => s > r.clock - win).length;
  return n / 5 * (60 / win);
}
function hud(force) {
  const r = run; if (!r) return;
  if (force) hc = {};
  setTxt('hWpm', String(Math.round(r.activeT > 1 ? liveWpm() : 0)));
  const tot = r.correct + r.wrong; setTxt('hAcc', tot ? String(Math.round(r.correct / tot * 100)) : '100');
  setTxt('hXp', fmtNum(r.xp));
  setTxt('hGly', fmtNum(Math.floor(r.glyphs)));
  const targetText = r.target ? 'Target: ' + r.target.word + ' · ' + (r.target.word.length - r.target.prog) + ' remaining' : 'Target: none';
  setTxt('targetHud', targetText);
  $('#targetHud').classList.toggle('none', !r.target);
  let mid = '';
  if (r.mode === 'waves') mid = 'wave <b>' + Math.max(1, r.wave) + '</b>' + (r.mod ? ' · ' + r.mod : '');
  else if (r.mode === 'timed') mid = 'time <b>' + fmtTime(Math.ceil(r.opt - r.clock)) + '</b>';
  else if (r.mode === 'sprint') mid = 'kills <b>' + r.kills + '/' + r.opt + '</b> · <b>' + fmtTime(r.clock + r.penalty) + '</b>';
  else if (r.mode === 'study') mid = 'study · <b>' + r.kills + '/' + r.opt + '</b>';
  else mid = 'zen · <b>' + r.kills + '</b> slain';
  if (hc.mid !== mid) { hc.mid = mid; $('#hudMid').innerHTML = mid; }
  const lv = levelFor(P.xp + Math.round(r.xp)), w = (lv.into / lv.need * 100).toFixed(1) + '%';
  if (hc.xpw !== w) { hc.xpw = w; $('#xpFill').style.width = w; }
  updateBar();
}
function renderHearts() {
  const r = run, el = $('#hearts'); el.textContent = '';
  if (r.mode !== 'waves') { el.hidden = true; return; }
  el.hidden = false;
  const NS = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < r.maxHearts; i++) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    if (i < r.hearts) { p.setAttribute('fill', '#ff6a7f'); } else { p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#454b66'); p.setAttribute('stroke-width', '1.6'); }
    s.appendChild(p); el.appendChild(s);
  }
}

/* results */
function showResults(reason) {
  const r = run; r.state = 'done';
  const total = r.correct + r.wrong, acc = total ? r.correct / total * 100 : 100;
  const wpm = r.activeT > 1 ? r.correct / 5 / (r.activeT / 60) : 0;
  const bonusPct = r.kills >= 5 ? (acc >= 98 ? .15 : acc >= 95 ? .08 : 0) : 0;
  const dn = dayNum(); if (r.kills > 0 && P.last !== dn) { P.streak = P.last === dn - 1 ? (P.streak || 0) + 1 : 1; P.last = dn; }
  const sMult = 1 + Math.min(.3, .05 * Math.max(0, streakNow() - 1));
  let gain = Math.round(r.xp * (1 + bonusPct) * sMult);
  const oldXp = P.xp, oldL = levelFor(oldXp).level;
  const natural = reason !== 'ended';
  let newBest = false;
  let glyphGain = Math.floor(r.glyphs);
  const fc = { r, wpm, acc, reason }, newFeats = [];
  for (const f of FEATS) if (!P.feats[f.id] && f.test(fc)) { P.feats[f.id] = 1; newFeats.push(f); gain += f.xp; glyphGain += Math.round(f.xp / 5); }
  const qs = questState(), qDone = [];
  for (const id of qs.ids) {
    const q = QPOOL.find(x => x.id === id); if (!q || qs.done[id]) continue;
    const v = q.get(fc); qs.prog[id] = q.kind === 'sum' ? (qs.prog[id] || 0) + v : Math.max(qs.prog[id] || 0, v);
    if (qs.prog[id] >= q.target) { qs.done[id] = 1; qDone.push(q); P.qn = (P.qn || 0) + 1; glyphGain += q.reward; }
  }
  let qBonus = false;
  if (!qs.bonus && qs.ids.length && qs.ids.every(id => qs.done[id])) { qs.bonus = 1; qBonus = true; glyphGain += 100; }
  P.xp += gain; P.kills += r.kills; P.chars += r.correct; P.runs++;
  const lvAfter = levelFor(P.xp).level, lvGly = (() => { let g = 0; for (let l = oldL + 1; l <= lvAfter; l++) g += 25 * l; return g; })();
  let dailyB = false;
  if (r.kills > 0 && P.dg !== dayNum()) { P.dg = dayNum(); glyphGain += 50; dailyB = true; }
  glyphGain += lvGly; P.glyphs = (P.glyphs || 0) + glyphGain;
  if (!P.hist) P.hist = [];
  if (r.kills > 0) { P.hist.unshift({ t: Date.now(), m: MODES[r.mode].label + (r.opt ? ' ' + MODES[r.mode].fmt(r.opt) : ''), wpm: Math.round(wpm), acc: Math.round(acc), k: r.kills, xp: gain }); P.hist.length = Math.min(P.hist.length, 12); }
  if (wpm > P.bestWpm && r.correct > 30) { P.bestWpm = wpm; newBest = true; }
  if (r.mode === 'waves') P.bestWave = Math.max(P.bestWave, r.wave);
  if (natural && r.mode !== 'zen') {
    const key = r.mode === 'waves' ? (r.opt === 2 ? 'waves:2' : 'waves') : r.opt ? r.mode + ':' + r.opt : r.mode, rec = P.rec[key] || { best: 0, wpm: 0 };
    if (r.mode === 'waves') { if (r.wave > rec.best) { rec.best = r.wave; newBest = true; } }
    else if (r.mode === 'timed') { if (r.kills > rec.best) { rec.best = r.kills; newBest = true; } }
    else if ((r.mode === 'sprint' || r.mode === 'study') && reason === 'done') { const tm = r.clock + r.penalty; if (!rec.best || tm < rec.best) { rec.best = Math.round(tm * 10) / 10; newBest = true; } }
    rec.wpm = Math.max(rec.wpm, wpm); P.rec[key] = rec;
  }
  const sessionPayload = {
    name: (P.name || 'Warden').slice(0, 16),
    xp: Math.round(P.xp),
    level: levelFor(P.xp).level,
    bestWpm: Math.round(P.bestWpm),
    bestWave: P.bestWave,
    kills: P.kills,
    words: lexFound(),
    session: {
      mode: r.mode,
      deck: r.cat,
      diff: r.diffId,
      reason,
      wpm: Math.round(wpm),
      accuracy: Math.round(acc),
      kills: r.kills,
      cleanWords: r.cleanWords,
      bestCombo: r.bestCombo,
      durationSec: Math.round(r.clock),
      xpEarned: gain,
      missedKeys: r.missed,
      confusions: r.confusions,
      weakCommands: (r.mode === 'study' ? r.weakSet : []).slice(0, 20).map(w => {
        const e = LEX[w];
        return { word: w, def: e ? e.def : '', where: e ? e.where : '', ex: e ? e.ex : '' };
      }),
      samples: r.samples
    }
  };
  lastSessionPayload = sessionPayload;
  save(); pushScore(sessionPayload);

  const titles = { dead: 'Wave ' + r.wave + ' reached', time: "Time's up", done: 'Sprint complete', ended: 'Run ended' };
  $('#rMode').textContent = MODES[r.mode].label + (r.opt ? ' · ' + MODES[r.mode].fmt(r.opt) : '') + (r.mutTxt ? ' · ' + r.mutTxt : '') + ' · ' + (r.diff.arcane && r.mode !== 'study' ? 'Arcane lexicon' : CATS[r.cat].name + ' · ' + (r.mode === 'study' && r.diff.arcane ? 'Expert' : r.diff.label));
  $('#rTitle').textContent = titles[reason] || 'Run ended';
  const grid = $('#rGrid'); grid.textContent = '';
  const cells = [['wpm', Math.round(wpm), newBest], ['accuracy', Math.round(acc) + '%'], ['slain', r.kills], ['best combo', r.bestCombo], ['clean words', r.cleanWords], ['time', fmtTime(r.clock + r.penalty)]];
  if (r.mode === 'study') cells[4] = ['grade', gradeFor(acc)];
  cells.forEach(([k, v, best]) => { const d = document.createElement('div'); if (best) d.className = 'best'; const s = document.createElement('small'); s.textContent = k; const b = document.createElement('b'); b.textContent = v; d.append(s, b); grid.appendChild(d); });
  const newL = levelFor(P.xp).level, ul = $('#rUnlocks'); ul.textContent = '';
  if (newL > oldL) for (const u of UNLOCKS.filter(u => u.lvl > oldL && u.lvl <= newL)) { const li = document.createElement('li'); li.textContent = 'Unlocked: ' + u.txt; ul.appendChild(li); }
  for (const f of newFeats) { const li = document.createElement('li'); li.textContent = 'Feat: ' + f.name + ' +' + f.xp + ' xp, +' + Math.round(f.xp / 5) + ' glyphs'; ul.appendChild(li); }
  if (dailyB) { const li = document.createElement('li'); li.textContent = 'First run of the day: +50 glyphs'; ul.appendChild(li); }
  for (const q of qDone) { const li = document.createElement('li'); li.textContent = 'Quest done: ' + q.txt(q.target) + ' +' + q.reward + ' glyphs'; ul.appendChild(li); }
  if (qBonus) { const li = document.createElement('li'); li.textContent = 'All daily quests done: +100 glyphs'; ul.appendChild(li); }
  $('#rGly').textContent = '◆ +' + fmtNum(glyphGain) + ' glyphs' + (lvGly ? ' (' + fmtNum(lvGly) + ' from level-ups)' : '') + ' · balance ' + fmtNum(P.glyphs) + '. Spend them in the Forge.';
  const tk = Object.entries(r.missed).sort((a, b) => b[1] - a[1]).slice(0, 4);
  $('#rTrouble').textContent = tk.length ? 'Trouble keys: ' + tk.map(([k, n]) => k + ' ×' + n).join('   ') : '';
  const nextRun = $('#rNext'), practice = $('#rPractice'), nextText = $('#rNextText');
  if (nextRun && practice && nextText) {
    let action = 'Play another Quick Run';
    const S = P.sel;
    if (!S.mut) S.mut = {};
    if (r.mode === 'study' && r.weakSet.length) {
      action = 'Practice ' + r.weakSet.length + ' weak study item' + (r.weakSet.length === 1 ? '' : 's');
      S.mode = 'study';
    } else if (acc < 92) {
      action = 'Retry with slower, cleaner pacing';
      S.diff = curLevel() >= 1 ? 'easy' : 'beginner';
    } else if (tk.length) {
      action = 'Practice the trouble keys';
      S.mode = 'waves'; S.cat = curLevel() >= 2 ? 'drill' : 'common'; S.diff = 'normal';
    } else if (r.mode === 'study' && acc >= 95 && wpm >= 40) {
      action = 'Try a harder topic or Expert';
      S.mode = 'study'; S.diff = 'arcane';
    } else if (acc >= 95 && wpm >= 55) {
      action = 'Try Hard or a challenge modifier';
      S.diff = 'hard'; S.mut.fog = 1;
    } else {
      S.mode = 'waves'; S.cat = 'common'; S.diff = 'normal'; S.opt.waves = 1;
      for (const k of Object.keys(S.mut)) S.mut[k] = 0;
    }
    nextText.textContent = action + ' based on this session.';
    nextRun.hidden = false;
    practice.onclick = () => {
      save();
      $('#results').hidden = true;
      startGame();
    };
  }
  const aiBtn = $('#rAiBtn'), aiOut = $('#rAiOut');
  if (aiBtn && aiOut) {
    aiOut.hidden = true;
    aiOut.textContent = '';
    aiBtn.disabled = false;
    aiBtn.textContent = 'Summarize session';
    aiBtn.onclick = async () => {
      if (!window.wwCloud || !lastSessionPayload) return;
      aiBtn.disabled = true;
      aiBtn.textContent = 'Analyzing...';
      aiOut.hidden = false;
      aiOut.textContent = 'Generating personalized feedback...';
      try {
        const res = await window.wwCloud.requestAiSummary(lastSessionPayload.session);
        aiOut.textContent = '';
        const p = document.createElement('p');
        p.style.margin = '0';
        p.textContent = res.summary || 'Session reviewed.';
        aiOut.appendChild(p);
        if (Array.isArray(res.tips) && res.tips.length) {
          const ul = document.createElement('ul');
          for (const tip of res.tips) {
            const li = document.createElement('li');
            li.textContent = tip;
            ul.appendChild(li);
          }
          aiOut.appendChild(ul);
        }
        const meta = document.createElement('div');
        meta.className = 'ai-meta';
        meta.textContent = 'Source: ' + (res.provider || 'coach');
        aiOut.appendChild(meta);
        aiBtn.textContent = 'Refresh summary';
        aiBtn.disabled = false;
      } catch (err) {
        aiOut.textContent = 'AI Coach unavailable right now (' + (err && err.message ? err.message : 'offline') + ').';
        aiBtn.textContent = 'Retry';
        aiBtn.disabled = false;
      }
    };
  }
  const rw = $('#rWords'); rw.textContent = '';
  if ($('#rReview')) $('#rReview').hidden = true;
  if (r.found.length) {
    const h = document.createElement('p'); h.className = 'eyebrow'; h.textContent = 'New words · ' + r.found.length + ' (+' + r.discXp + ' xp)'; rw.appendChild(h);
    const ul2 = document.createElement('ul');
    for (const w of r.found.slice(0, 5)) {
      const e = LEX[w], li = document.createElement('li'), b = document.createElement('b'), it = document.createElement('i');
      b.textContent = w; it.textContent = ' ' + posName(e.pos) + ' '; li.append(b, it, document.createTextNode('— ' + e.def));
      if (e.ex) { const x = document.createElement('code'); x.className = 'exb'; x.textContent = (e.where ? e.where + ': ' : '') + e.ex; li.appendChild(x); }
      ul2.appendChild(li);
    }
    rw.appendChild(ul2);
    if (r.found.length > 5) { const m = document.createElement('p'); m.className = 'note'; m.textContent = '+' + (r.found.length - 5) + ' more waiting in your Lexicon.'; rw.appendChild(m); }
  }
  if (r.mode === 'study' && r.weakSet.length) {
    const h2 = document.createElement('p'); h2.className = 'eyebrow'; h2.textContent = 'Review these · ' + r.weakSet.length; rw.appendChild(h2);
    const ul3 = document.createElement('ul');
    for (const w of r.weakSet.slice(0, 6)) {
      const e = LEX[w]; if (!e) continue; const li = document.createElement('li'), b = document.createElement('b');
      b.textContent = w; li.append(b, document.createTextNode(' — ' + e.def));
      const state = P.weak && P.weak[w] ? 'relearning ×' + P.weak[w] : (P.lex[w] && P.lex[w][1] >= 10 ? 'mastered' : 'weak');
      const st = document.createElement('i'); st.textContent = ' ' + state; li.appendChild(st);
      if (e.where) li.appendChild(document.createTextNode(' Used in: ' + e.where + '.'));
      if (e.ex) { const x = document.createElement('code'); x.className = 'exb'; x.textContent = e.ex; li.appendChild(x); }
      ul3.appendChild(li);
    }
    rw.appendChild(ul3);
    if (r.weakSet.length > 6) { const m2 = document.createElement('p'); m2.className = 'note'; m2.textContent = '+' + (r.weakSet.length - 6) + ' more. They will come back more often until you get them right.'; rw.appendChild(m2); }
    const review = $('#rReview'); if (review) { review.hidden = false; review.onclick = () => { bookQ = r.weakSet[0]; $('#bookSearch').value = bookQ; setScreen('book'); renderEntries(); }; }
  }
  resultsAt = performance.now();
  $('#results').hidden = false;
  $('#rXp').textContent = '+' + fmtNum(gain) + ' xp' + (bonusPct ? ' · ' + Math.round(bonusPct * 100) + '% accuracy bonus' : '') + (r.bonus > 1 ? ' · daily ★' : '') + (sMult > 1 ? ' · streak +' + Math.round((sMult - 1) * 100) + '%' : '');
  drawGraph(r);
  animateXp(oldXp, gain, oldL);
  if (newL > oldL) sfx.level();
}
function drawGraph(r) {
  const c = $('#rGraph'), g = c.getContext('2d'), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
  if (!w) return;
  c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  const s = r.samples, T = Math.max(3, r.clock);
  g.font = '600 10px "JetBrains Mono",monospace'; g.textBaseline = 'middle';
  if (s.length < 3) { g.fillStyle = '#6c7391'; g.textAlign = 'center'; g.fillText('Not enough data for a graph', w / 2, h / 2); return; }
  const max = Math.max(40, ...s) * 1.1, X = t => 8 + (w - 16) * t / T, Y = v => h - 16 - (h - 28) * v / max;
  g.beginPath(); g.moveTo(X(1), h - 16); s.forEach((v, i) => g.lineTo(X(i + 1), Y(v))); g.lineTo(X(s.length), h - 16); g.closePath();
  g.fillStyle = 'rgba(111,242,197,.12)'; g.fill();
  g.beginPath(); s.forEach((v, i) => (i ? g.lineTo(X(i + 1), Y(v)) : g.moveTo(X(i + 1), Y(v)))); g.strokeStyle = '#6ff2c5'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = '#ff6a7f'; for (const e of r.errs) g.fillRect(X(e) - 1, h - 12, 2, 6);
  g.fillStyle = '#6c7391'; g.textAlign = 'left'; g.fillText(Math.round(max / 1.1) + ' wpm', 8, 9);
}
let xpAnim = 0, resultsAt = 0;
function animateXp(from, gain, startL) {
  cancelAnimationFrame(xpAnim);
  const lvlEl = $('#rLvl'), bar = $('#rBar'); let shownL = startL;
  const set = xp => { const lv = levelFor(xp); lvlEl.textContent = 'Level ' + lv.level + ' · ' + rankFor(lv.level); bar.style.width = (lv.into / lv.need * 100).toFixed(1) + '%'; if (lv.level !== shownL) { shownL = lv.level; lvlEl.classList.remove('lvlup'); void lvlEl.offsetWidth; lvlEl.classList.add('lvlup'); } };
  set(from);
  if (reduceMotion || !gain) { set(from + gain); return; }
  const t0 = performance.now(), dur = Math.min(2200, 700 + gain * 2);
  const step = now => { const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3); set(from + gain * e); if (k < 1) xpAnim = requestAnimationFrame(step); };
  xpAnim = requestAnimationFrame(step);
}

/* pause */
function setPaused(p) {
  if (!run || run.state === 'done' || run.state === 'ending') return;
  run.paused = p; $('#pause').hidden = !p; if (!p && run.state === 'play') run.resume = 2.4;
  if (!p && COARSE) $('#kb').focus();
}

/* input */
const kb = $('#kb');
window.addEventListener('keydown', e => {
  const inInput = e.target && e.target.tagName === 'INPUT' && e.target !== kb;
  if (e.key === 'Escape' && !$('#leaderboardModal').hidden) {
    e.preventDefault();
    $('#leaderboardModal').hidden = true;
    return;
  }
  if (e.key === 'Escape' && !$('#tutorialModal').hidden) {
    e.preventDefault();
    dismissTutorial();
    return;
  }
  if (screen === 'session') { sessKey(e); return; }
  if (screen === 'book' || screen === 'forge') { if (e.key === 'Escape') { e.preventDefault(); setScreen('menu'); } return; }
  if (screen === 'custom' || screen === 'study' || screen === 'progress' || screen === 'settings') {
    if (e.key === 'Escape') { e.preventDefault(); setScreen('menu'); }
    return;
  }
  if (screen === 'menu') {
    if (e.key === 'Enter' && !inInput) { e.preventDefault(); beginQuickPlay(); }
    else if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) && Object.keys(MODES)[+e.key - 1]) { P.sel.mode = Object.keys(MODES)[+e.key - 1]; save(); renderSetup(); }
    else if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); resetArmed = false; setScreen('forge'); }
    else if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); setScreen('book'); }
    else if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 's' || e.key === 'S')) { e.preventDefault(); setScreen('session'); }
    return;
  }
  if (!run) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('#results').hidden) {
    if (e.key === 'Enter') { e.preventDefault(); if (performance.now() - resultsAt > 700) startGame(); }
    else if (e.key === 'Escape') { e.preventDefault(); setScreen('menu'); run = null; }
    return;
  }
  if (e.key === 'Escape') { e.preventDefault(); setPaused(!run.paused); return; }
  if (run.paused) {
    const k = e.key.toLowerCase();
    if (e.key === 'Enter') { e.preventDefault(); setPaused(false); }
    else if (k === 'q') { e.preventDefault(); quitRun(); }
    else if (k === 'e') { e.preventDefault(); endEarly(); }
    else if (k === 'r') { e.preventDefault(); startGame(); }
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    if (!run.mobs.length) return;
    const ordered = [...run.mobs].sort((a, b) => b.x - a.x);
    if (!run.target) {
      run.target = ordered[0];
      run.target.prog = 0;
    } else {
      const current = ordered.indexOf(run.target);
      run.target = ordered[(current >= 0 ? current + 1 : 0) % ordered.length];
      run.target.prog = 0;
    }
    return;
  }
  if (e.key === 'Enter') { e.preventDefault(); fireNova(); return; }
  const AB = { ArrowLeft: 'frost', ArrowRight: 'mend', ArrowUp: 'surge', ArrowDown: 'aegis' };
  if (AB[e.key]) { e.preventDefault(); useAbility(AB[e.key]); return; }
  if (e.key.length === 1 && !e.isComposing) { e.preventDefault(); onChar(e.key); }
});
kb.addEventListener('input', () => { const v = kb.value; kb.value = ''; for (const ch of v) onChar(ch); });
$('#stage').addEventListener('pointerdown', () => { if (COARSE && run && !run.paused) kb.focus(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); if (document.hidden && run && run.state === 'play') setPaused(true); });
window.addEventListener('pagehide', save);

$('#play').addEventListener('click', startGame);
$('#pResume').addEventListener('click', () => setPaused(false));
function endEarly() { if (!run) return; $('#pause').hidden = true; run.paused = false; run.target = null; run.state = 'done'; run.shown = true; showResults('ended'); }
function quitRun() { save(); $('#pause').hidden = true; $('#results').hidden = true; run = null; setScreen('menu'); }
$('#pEnd').addEventListener('click', endEarly);
$('#pQuit').addEventListener('click', quitRun);
$('#pRestart').addEventListener('click', startGame);
$('#rAgain').addEventListener('click', startGame);
$('#rMenu').addEventListener('click', () => { setScreen('menu'); run = null; });
$('#muteBtn').addEventListener('click', () => { P.muted = !P.muted; save(); $('#muteBtn').textContent = P.muted ? 'sound off' : 'sound on'; });
$('#callsign').addEventListener('input', e => { P.name = e.target.value.replace(/[^\w \-.]/g, '').slice(0, 16); save(); });
$('#callsign').addEventListener('change', () => { pushScore(); });
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) { tab = b.dataset.tab; renderPanel(); } });

/* ───────────── study session: play your own files ───────────── */
const DKEY = 'wordwarden.docs.v1';
let DOCS = [];
try { const raw = (window.wwDesktop && window.wwDesktop.loadDocs && window.wwDesktop.loadDocs()) || localStorage.getItem(DKEY); DOCS = JSON.parse(raw) || []; if (!Array.isArray(DOCS)) DOCS = []; } catch (e) { DOCS = []; }
function saveDocs() {
  const j = JSON.stringify(DOCS); let ok = false;
  try { localStorage.setItem(DKEY, j); ok = true; } catch (e) {}
  try { if (window.wwDesktop && window.wwDesktop.saveDocs) { window.wwDesktop.saveDocs(j); ok = true; } } catch (e) {}
  return ok;
}
const sEl = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) { e.className = cls; if (/qtext|opt|qsrc|ans|tin/.test(cls)) e.dir = 'auto'; } if (txt !== undefined) e.textContent = txt; return e; };
const sRoot = $('#sessRoot');
let sView = 'home', sDoc = null, sCfg = Object.assign({ style: 'quiz', len: 20 }, P.sel.sess || {}), sRun = null, sMsgTxt = '';
const SAMPLE = `# Network basics
A switch forwards frames between devices in the same LAN using MAC addresses.
A router forwards packets between different networks using IP addresses.
The default gateway is the router address that hosts use to reach other networks.
# DHCP
DHCP automatically gives hosts an IP address, a subnet mask, a default gateway and a DNS server.
The DHCP process has four steps: Discover, Offer, Request and Acknowledge.
DHCP uses UDP port 67 on the server and UDP port 68 on the client.
# The OSI model
The OSI model has seven layers: Physical, Data Link, Network, Transport, Session, Presentation and Application.
Switches work at Layer 2, the Data Link layer, while routers work at Layer 3, the Network layer.
TCP is a reliable transport protocol that uses a three-way handshake to open a connection.
UDP is a fast transport protocol that does not guarantee delivery.
# Subnetting
A subnet mask of 255.255.255.0 is written as /24 and allows 254 usable host addresses.
Private IPv4 addresses include the ranges 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.
NAT translates private addresses into a public address at the edge of the network.
DNS translates domain names such as example.com into IP addresses.`;

const SAMPLE_CALC = `# Ohm's law practice

1. A resistor of 1000Ω is connected to a 1.2V battery. Calculate the current through it.

2. A device of 12Ω draws 0.5A. What voltage is it connected to?

3. A heater draws 4.4A from a 220V supply. What is its resistance?

4. What is the power of a 12V lamp that draws 2A?

5. What is 12 × 7 + 3?
`;
const SAMPLE_HE = `# חוק אוהם
חוק אוהם קובע שהמתח על נגד שווה למכפלת הזרם בהתנגדות.
ההתנגדות נמדדת ביחידות של אוהם והזרם נמדד באמפר.
המתח החשמלי נמדד בוולט ומסומן באות V.
הספק חשמלי שווה למכפלת המתח בזרם ונמדד בוואט.
# חוקי קירכהוף
חוק הזרמים של קירכהוף קובע שסכום הזרמים הנכנסים לצומת שווה לסכום הזרמים היוצאים ממנו.
חוק המתחים של קירכהוף קובע שסכום המתחים בלולאה סגורה שווה לאפס.
# קבלים וסלילים
קבל הוא רכיב שאוגר אנרגיה בשדה חשמלי ויחידת הקיבול שלו היא פרד.
סליל הוא רכיב שאוגר אנרגיה בשדה מגנטי ויחידת ההשראות שלו היא הנרי.
בחיבור טורי של נגדים ההתנגדות השקולה שווה לסכום ההתנגדויות.
בחיבור מקבילי של נגדים המתח על כל הנגדים זהה.
דיודה מאפשרת מעבר זרם בכיוון אחד בלבד.
טרנזיסטור משמש כמגבר או כמתג אלקטרוני.`;

/* --- zip reader (docx, pptx, odt, odp) --- */
async function unzip(buf) {
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This file is not a valid document.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const files = {};
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    files[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl))] = { method, csize, off };
    p += 46 + nl + el + cl;
  }
  return {
    names: Object.keys(files),
    async read(name) {
      const f = files[name]; if (!f) return null;
      const ln = dv.getUint16(f.off + 26, true), le = dv.getUint16(f.off + 28, true), st = f.off + 30 + ln + le, data = u8.subarray(st, st + f.csize);
      if (f.method === 0) return new TextDecoder().decode(data);
      if (f.method !== 8) throw new Error('This file uses a compression type I cannot read.');
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot open zipped documents. Try a recent Chrome, Edge or Safari, or paste the text.');
      const out = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new TextDecoder().decode(await new Response(out).arrayBuffer());
    }
  };
}
const xmlDoc = s => new DOMParser().parseFromString(s, 'application/xml');
const cleanT = t => t.replace(/[ \s]+/g, ' ').trim();
async function blocksDocx(z) {
  const x = await z.read('word/document.xml'); if (!x) throw new Error('No text found in this Word file.');
  const out = [];
  for (const p of xmlDoc(x).getElementsByTagName('w:p')) {
    const ps = p.getElementsByTagName('w:pStyle')[0], style = ps ? (ps.getAttribute('w:val') || '') : '';
    let t = ''; for (const nd of p.getElementsByTagName('*')) { const nn = nd.nodeName; if (nn === 'w:t') t += nd.textContent; else if (nn === 'w:tab' || nn === 'w:br') t += ' '; }
    t = cleanT(t); if (!t) continue;
    out.push([t, /^(heading|title|subtitle|titre|kop)/i.test(style) ? 1 : 0, p.getElementsByTagName('w:numPr').length ? 1 : 0]);
  }
  return out;
}
async function blocksPptx(z) {
  const slides = z.names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/(\d+)\.xml/)[1]) - parseInt(b.match(/(\d+)\.xml/)[1]));
  if (!slides.length) throw new Error('No slides found in this file.');
  const out = [];
  for (const sn of slides) {
    const num = sn.match(/(\d+)\.xml/)[1];
    const d = xmlDoc(await z.read(sn)); let gotTitle = false;
    for (const sp of d.getElementsByTagName('p:sp')) {
      const ph = sp.getElementsByTagName('p:ph')[0], type = ph ? (ph.getAttribute('type') || '') : '';
      if (type === 'sldNum' || type === 'dt' || type === 'ftr') continue;
      const isTitle = type === 'title' || type === 'ctrTitle';
      const paras = [...sp.getElementsByTagName('a:p')].map(pp => cleanT([...pp.getElementsByTagName('a:t')].map(t => t.textContent).join(''))).filter(Boolean);
      if (isTitle && paras.length && !gotTitle) { out.push([paras.join(' '), 1]); gotTitle = true; continue; }
      for (const t of paras) out.push([t, 0]);
    }
    for (const tbl of d.getElementsByTagName('a:tc')) { const t = cleanT([...tbl.getElementsByTagName('a:t')].map(x => x.textContent).join(' ')); if (t) out.push([t, 0]); }
    const nz = await z.read('ppt/notesSlides/notesSlide' + num + '.xml');
    if (nz) for (const sp of xmlDoc(nz).getElementsByTagName('p:sp')) {
      const ph = sp.getElementsByTagName('p:ph')[0], type = ph ? (ph.getAttribute('type') || '') : '';
      if (type === 'sldNum' || type === 'sldImg') continue;
      for (const pp of sp.getElementsByTagName('a:p')) { const t = cleanT([...pp.getElementsByTagName('a:t')].map(t2 => t2.textContent).join('')); if (t) out.push([t, 0]); }
    }
  }
  return out;
}
async function blocksOdf(z) {
  const x = await z.read('content.xml'); if (!x) throw new Error('No text found in this file.');
  const out = [];
  for (const nd of xmlDoc(x).getElementsByTagName('*')) {
    if (nd.nodeName !== 'text:h' && nd.nodeName !== 'text:p') continue;
    const t = cleanT(nd.textContent); if (t) out.push([t, nd.nodeName === 'text:h' ? 1 : 0]);
  }
  return out;
}
function blocksText(txt, ext) {
  if (ext === 'html' || ext === 'htm') {
    const d = new DOMParser().parseFromString(txt, 'text/html'); d.querySelectorAll('script,style,noscript').forEach(n => n.remove());
    const out = []; d.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,td,th,blockquote,pre').forEach(n => { if (n.querySelector('p,li,td,h1,h2,h3')) return; const t = cleanT(n.textContent); if (t) out.push([t, /^H\d$/.test(n.tagName) ? 1 : 0]); });
    return out;
  }
  if (ext === 'rtf') txt = txt.replace(/\\par[d]?/g, '\n').replace(/\\'[0-9a-f]{2}/gi, '').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '');
  const lines = txt.replace(/\r/g, '').split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim(); if (!raw) continue;
    const md = raw.match(/^#{1,6}\s+(.*)$/);
    if (md) { out.push([cleanT(md[1]), 1]); continue; }
    const next = (lines[i + 1] || '').trim();
    out.push([cleanT(raw), raw.length < 50 && !/[.!?:,;]$/.test(raw) && next && next.length > raw.length && !/^[-*•]/.test(raw) ? 1 : 0]);
  }
  return out;
}
/* --- web pages: read an article, drop the clutter, keep the topic --- */
const WEB_JUNK = /(^|[\s_-])(ads?|advert\w*|banner|cookie\w*|consent|gdpr|promo\w*|sponsor\w*|sidebar|menu|navbar?|breadcrumbs?|footer|comments?|share|sharing|social|newsletter|subscribe|signup|related|recommended|popup|modal|toc|pagination|pager|skip)($|[\s_-])/i;
const WEB_BOILER = /cookie|subscribe|newsletter|all rights reserved|©|privacy policy|terms (of|and)|share (this|on)|follow us|sign (up|in)|log ?in|next (lesson|article|chapter|page)|previous (lesson|article|chapter|page)|was this (page|article|helpful)|click here|advertis|sponsored|read more|related (articles|lessons|posts|topics)|back to top/i;
const WEB_STOP = new Set('what is are the a an how does do to of in and for introduction intro guide tutorial overview explained basics why when with about your you from vs'.split(' '));
const linkLen = n => [...n.querySelectorAll('a')].reduce((s, a) => s + a.textContent.length, 0);
function webTopic(title, pageUrl) {
  let slug = ''; try { slug = decodeURIComponent(new URL(pageUrl).pathname.split('/').filter(Boolean).pop() || '').replace(/\.\w+$/, ''); } catch (e) {}
  const toks = s => s.match(/[A-Za-zא-ת][A-Za-z0-9א-ת+#.-]*/g) || [], keep = w => w.length >= 2 && !WEB_STOP.has(w.toLowerCase());
  const fromT = toks(title.split(/[|–—:]/)[0]).filter(keep), fromS = toks(slug.replace(/[-_]+/g, ' ')).filter(keep);
  const terms = [...new Set([...fromS, ...fromT].map(w => w.toLowerCase().replace(/[.-]+$/, '')))].filter(w => w.length >= 2);
  const acr = fromT.find(w => /^[A-Z][A-Z0-9]{1,5}$/.test(w)) || (fromS.length === 1 && fromS[0].length <= 5 ? fromS[0].toUpperCase() : '');
  const name = acr || cleanT(title.split(/[|–—:]/)[0]).replace(/^(what is|what are|how does|how do|introduction to|intro to)\s+/i, '').replace(/\?+$/, '') || terms.join(' ') || 'Web page';
  return { name: name.slice(0, 40), terms };
}
function blocksHtmlPage(html, pageUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let title = ''; const h1 = doc.querySelector('h1'); if (h1) title = cleanT(h1.textContent);
  if (!title) { const og = doc.querySelector('meta[property="og:title"]'); title = og ? cleanT(og.getAttribute('content') || '') : ''; }
  if (!title) title = cleanT(doc.title || '');
  doc.querySelectorAll('script,style,noscript,template,svg,canvas,iframe,form,select,button,nav,footer,aside,dialog,[role=navigation],[role=banner],[role=complementary],[aria-hidden=true],[hidden]').forEach(n => n.remove());
  doc.querySelectorAll('[class],[id]').forEach(n => {
    if (!n.isConnected || /^(BODY|HTML|ARTICLE|MAIN)$/.test(n.tagName)) return;
    if (WEB_JUNK.test((n.getAttribute('class') || '') + ' ' + (n.id || ''))) { const len = n.textContent.length; if (len < 1500 || linkLen(n) / Math.max(1, len) > .5) n.remove(); }
  });
  let root = [...doc.querySelectorAll('article')].sort((a, b) => b.textContent.length - a.textContent.length)[0] || doc.querySelector('main,[role=main]');
  const best = () => { let top = null, ts = 0; for (const n of doc.querySelectorAll('div,section,body')) { let s = 0; for (const c of n.children) if (c.tagName === 'P') { const l = c.textContent.length; if (l >= 40) s += l - linkLen(c); } if (s > ts) { ts = s; top = n; } } return top; };
  if (!root || root.textContent.length < 300) root = best() || doc.body;
  const out = [], seen = new Set();
  for (const el of root.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,dd,blockquote,figcaption,td,th')) {
    if (el.querySelector('p,li,td,th,h1,h2,h3,h4,h5,h6,blockquote')) continue;
    const t = cleanT(el.textContent); if (t.length < 3) continue;
    const head = /^H\d$/.test(el.tagName);
    if (!head) { if (linkLen(el) / t.length > .6 && t.length < 200) continue; if (t.length < 200 && WEB_BOILER.test(t)) continue; }
    else if (WEB_BOILER.test(t)) { out.push(['\u0000junk', 1]); continue; }
    if (seen.has(t)) continue; seen.add(t); out.push([t, head ? 1 : 0]);
  }
  const topic = webTopic(title, pageUrl), latin = topic.terms.length && topic.terms.every(w => /^[\x00-\x7f]+$/.test(w));
  let blocks = out;
  if (latin) {
    const re = new RegExp('\\b(' + topic.terms.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9])', 'i'), secs = [];
    let cur = { head: null, items: [] }; secs.push(cur);
    for (const b of out) { if (b[1]) { cur = { head: b, items: [] }; secs.push(cur); } else cur.items.push(b); }
    const keepSecs = secs.filter(s => !s.head || (s.head[0] !== '\u0000junk' && (re.test(s.head[0]) || s.items.some(b => re.test(b[0])))));
    const kept = keepSecs.flatMap(s => (s.head ? [s.head] : []).concat(s.items));
    if (kept.filter(b => !b[1]).length >= 6) blocks = kept;
  }
  blocks = blocks.filter(b => b[0] !== '\u0000junk');
  return { blocks, title, topic: topic.name, terms: topic.terms, dropped: out.length - blocks.length };
}
async function sFetchPage(raw) {
  let s = raw.trim(); if (!s) throw new Error('Type or paste a link first.');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
  let u; try { u = new URL(s); } catch (e) { throw new Error('That does not look like a web address.'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http and https links work.');
  if (window.wwDesktop && window.wwDesktop.fetchUrl) { const r = await window.wwDesktop.fetchUrl(u.href); if (r.error) throw new Error(r.error); return { text: r.text, type: r.type || '', url: r.url || u.href }; }
  if (window.wwCloud && window.wwCloud.fetchStudyUrl) {
    try {
      const r = await window.wwCloud.fetchStudyUrl(u.href);
      if (r && r.text) return { text: r.text, type: r.type || '', url: r.url || u.href };
    } catch (err) {
      if (err && err.message && !/404|NetworkError|Failed to fetch/i.test(err.message)) throw err;
    }
  }
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  try {
    const res = await fetch(u.href, { signal: ctl.signal }); if (!res.ok) throw new Error('The site answered with status ' + res.status + '.');
    const type = res.headers.get('content-type') || '', buf = await res.arrayBuffer();
    if (buf.byteLength > 6e6) throw new Error('That page is too large.');
    let text; try { text = new TextDecoder(((type.match(/charset=([\w-]+)/i) || [])[1]) || 'utf-8').decode(buf); } catch (e) { text = new TextDecoder().decode(buf); }
    return { text, type, url: res.url || u.href };
  } catch (e) {
    if (e && /status|large/.test(e.message)) throw e;
    throw new Error('A web browser is not allowed to read that site. The desktop app can read any public page. Here you can open the page, press Ctrl+A then Ctrl+C, and paste it under "Add pasted text".');
  } finally { clearTimeout(tm); }
}
async function sAddUrl(raw, focus) {
  const r = await sFetchPage(raw), host = (() => { try { return new URL(r.url).hostname.replace(/^www\./, ''); } catch (e) { return 'web'; } })();
  let blocks, name, avoid = [];
  if (/html|xml/i.test(r.type) || /^\s*(<!doctype html|<html)/i.test(r.text)) {
    const p = blocksHtmlPage(r.text, r.url); blocks = p.blocks; name = p.topic + ' · ' + host; avoid = p.terms;
    if (focus && focus.trim()) {
      const terms = focus.trim().split(/[\s,;]+/).filter(w => w.length >= 2), re = new RegExp('(' + terms.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'i');
      const secs = []; let cur = { head: null, items: [] }; secs.push(cur);
      for (const b of blocks) { if (b[1]) { cur = { head: b, items: [] }; secs.push(cur); } else cur.items.push(b); }
      const kept = secs.filter(s => !s.head || re.test(s.head[0]) || s.items.some(b => re.test(b[0]))).flatMap(s => (s.head ? [s.head] : []).concat(s.items));
      if (kept.filter(b => !b[1]).length >= 4) { blocks = kept; name = focus.trim().slice(0, 30) + ' · ' + host; avoid = terms.map(w => w.toLowerCase()); }
    }
  } else { blocks = blocksText(r.text, 'txt'); name = host; }
  const res = await sAddBlocks(name, blocks, avoid); res.name = name; return res;
}
async function readFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (file.size > 25e6) throw new Error('That file is too large (25 MB at most).');
  if (['docx', 'dotx', 'pptx', 'potx', 'odt', 'odp'].includes(ext)) {
    const z = await unzip(await file.arrayBuffer());
    return ext.startsWith('d') || ext === 'dotx' ? await blocksDocx(z) : ext.startsWith('p') ? await blocksPptx(z) : await blocksOdf(z);
  }
  if (ext === 'pdf') throw new Error('PDF files are not supported yet. Save it as .docx or .txt, or paste the text below.');
  if (['doc', 'ppt', 'xls', 'xlsx', 'pages', 'key'].includes(ext)) throw new Error('.' + ext + ' files are not supported. Open it and save as .docx or .pptx, or paste the text.');
  const buf = await file.arrayBuffer(); let txt; try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { txt = new TextDecoder('windows-1255').decode(buf); }
  if (/[\u0000-\u0008\u000e-\u001f]/.test(txt.slice(0, 2000))) throw new Error('This does not look like a text file.');
  return blocksText(txt, ext);
}

/* --- question builder --- */
const STOP = new Set('the a an and or but if then than that this these those there here is are was were be been being am do does did done have has had having of in on at to for from by with without within into onto over under about as it its they them their we our you your he she his her him not no nor so such can could may might must shall should will would also very more most much many some any each other another which who whom whose what when where why how while during after before between among through per via using used use uses based often usually typically however therefore thus because since although both either neither every'.split(' '));
const sNorm = x => x.toLowerCase().replace(/[\u0591-\u05C7]/g, '').replace(/[ךםןףץ]/g, c => 'כמנפצ'['ךםןףץ'.indexOf(c)]).replace(/[^a-z0-9\u05D0-\u05EA]+/g, '');
const HSTOP = new Set('של על את הוא היא הם הן אל אם או גם כי לא זה זו זאת אשר כל עם מן בין כמו אבל רק יש אין היה היו להיות ידי לפי כדי שבו שבה בו בה אותו אותה כך כאשר לאחר לפני תוך עוד אלה אלו מאוד יותר פחות ניתן ניתנת הינו הינה הנו שלו שלה שלהם נקרא נקראת נמצא נמצאת'.split(' '));
const isHe = w => /^[\u05D0-\u05EA]/.test(w);
const isAcr = w => /^[A-Z]{2,}[A-Za-z0-9]*$/.test(w) || /^[A-Z][a-z]+[A-Z]/.test(w);
function sTokens(s) {
  const re = /[\u05D0-\u05EA][\u05D0-\u05EA"'״׳\-]*|[A-Za-z][A-Za-z0-9'’\-\/]*|\d[\d.,]*(?:\s?%|\s?(?:ms|Mb\/s|Gb\/s|Mbps|Gbps|bits?|bytes?|KB|MB|GB|TB|Hz|kHz|MHz|GHz|km|cm|mm|kg|years?|days?|hours?|minutes?|seconds?)\b)?/g;
  const out = []; let m; while ((m = re.exec(s))) out.push({ w: m[0].replace(/[.,\-\/"'״׳]+$/, ''), i: m.index }); return out;
}
function sCands(s, freq, head) {
  const toks = sTokens(s), out = []; let k = 0;
  while (k < toks.length) {
    const t = toks[k], w = t.w, lw = w.toLowerCase();
    if (/^\d/.test(w)) { if (w.length >= 2 || /%/.test(w)) out.push({ txt: w, kind: 'num', i: t.i, score: 3 + (/[a-z%]/i.test(w) ? .6 : 0) }); k++; continue; }
    if (isAcr(w) && !STOP.has(lw)) { out.push({ txt: w, kind: 'acr', i: t.i, score: 5 }); k++; continue; }
    if (/^[A-Z]/.test(w) && !STOP.has(lw)) {
      let j = k;
      while (j + 1 < toks.length && j - k < 2 && /^[A-Z]/.test(toks[j + 1].w) && !isAcr(toks[j + 1].w) && !STOP.has(toks[j + 1].w.toLowerCase()) && s.slice(toks[j].i + toks[j].w.length, toks[j + 1].i) === ' ') j++;
      const txt = s.slice(t.i, toks[j].i + toks[j].w.length);
      if (!(k === 0 && j === k)) out.push({ txt, kind: 'cap', i: t.i, score: 4 + (head.has(lw) ? 1 : 0) + (j > k ? .4 : 0) });
      k = j + 1; continue;
    }
    if (isHe(w) && w.length >= 4 && !HSTOP.has(w)) { const f = freq[w] || 1; out.push({ txt: w, kind: 'low', i: t.i, score: 2.2 + Math.min(f, 6) * .3 + (head.has(w) ? 1.5 : 0) + (w.length >= 6 ? .4 : 0) - (f > 25 ? 1.5 : 0) }); k++; continue; }
    if (/^[a-z][a-z\-]+$/.test(w) && w.length >= 7 && !STOP.has(lw)) { const f = freq[lw] || 1; out.push({ txt: w, kind: 'low', i: t.i, score: 2 + Math.min(f, 6) * .3 + (head.has(lw) ? 1.5 : 0) + (w.length >= 11 ? .4 : 0) - (f > 25 ? 1.5 : 0) }); }
    k++;
  }
  return out;
}
function sDist(pool, ans, kind, src) {
  const lowSrc = src.toLowerCase(), la = ans.toLowerCase(), a = sNorm(ans);
  const ok = x => sNorm(x) !== a && !lowSrc.includes(x.toLowerCase()) && !x.toLowerCase().includes(la) && !la.includes(x.toLowerCase());
  const rank = arr => arr.filter(ok).map(x => [Math.abs(x.length - ans.length) + Math.random() * 4, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const out = rank([...pool[kind]]).slice(0, 3);
  const aff = { acr: ['cap', 'low', 'num'], cap: ['acr', 'low', 'num'], low: ['cap', 'acr', 'num'], num: ['acr', 'cap', 'low'] };
  if (out.length < 3) for (const k of aff[kind]) { for (const x of rank([...pool[k]])) { if (out.length >= 3) break; if (!out.includes(x)) out.push(x); } }
  return out.length >= 3 ? out : null;
}
/* --- worked problems: finds the numbers in a question and solves it --- */
const SQ_RE = /(\d+(?:[.,]\d+)?)(\s*)([kKmM]?(?:[ΩΩ]|[Oo]hms?)|אום(?:ים)?|(?:מילי)?אמפר(?:ים)?|[Aa]mps?|[mM]?[aA]|[mMkK]?[vV]|[Vv]olts?|וולט(?:ים)?|[mMkK]?[wW]|[Ww]atts?|וואט(?:ים)?|ואט)(?![A-Za-zא-ת])/g;
const SU = { V: 'V', I: 'A', R: 'Ω', P: 'W' };
function sUnitInfo(u) {
  let t = null, mult = 1;
  if (/[ΩΩ]|ohm|אום/i.test(u)) { t = 'R'; if (/^k/i.test(u)) mult = 1e3; else if (/^M/.test(u)) mult = 1e6; else if (/^m/.test(u)) mult = 1e-3; }
  else if (/אמפר|^[Aa]mp|^[mM]?[aA]$/.test(u)) { t = 'I'; if (/^מילי|^[mM][aA]$/.test(u)) mult = 1e-3; }
  else if (/וולט|^[Vv]olt|^[mMkK]?[vV]$/.test(u)) { t = 'V'; if (/^[mM][vV]$/.test(u)) mult = 1e-3; else if (/^[kK][vV]$/.test(u)) mult = 1e3; }
  else if (/וואט|ואט|^[Ww]att|^[mMkK]?[wW]$/.test(u)) { t = 'P'; if (/^[mM][wW]$/.test(u)) mult = 1e-3; else if (/^[kK][wW]$/.test(u)) mult = 1e3; }
  return t ? { t, mult } : null;
}
function sParseQ(text) {
  const re = new RegExp(SQ_RE.source, 'g'), out = []; let m;
  while ((m = re.exec(text))) {
    if (m[2] && /^[a-z]$/.test(m[3])) continue;
    const n = parseFloat(m[1].replace(/,(\d{1,2})$/, '.$1').replace(/,/g, '')), ui = sUnitInfo(m[3]);
    if (ui && isFinite(n)) out.push({ t: ui.t, v: n * ui.mult, raw: n, mult: ui.mult, u: m[3] });
  }
  return out;
}
const sNum = v => isFinite(v) ? String(parseFloat(v.toPrecision(4))) : '?';
function sScale(t, v) { const a = Math.abs(v); if (t === 'R') return a >= 1e4 ? 1e3 : 1; if (a > 0 && a < .1) return 1e-3; return a >= 1e3 ? 1e3 : 1; }
const sQty = (t, v) => { const s = sScale(t, v); return sNum(v / s) + ' ' + (s === 1e-3 ? 'm' : s === 1e3 ? 'k' : '') + SU[t]; };
const SRULES = [
  ['R', 'VI', (V, I) => V / I, 'V ÷ I'], ['V', 'IR', (I, R) => I * R, 'I × R'], ['I', 'VR', (V, R) => V / R, 'V ÷ R'],
  ['P', 'VI', (V, I) => V * I, 'V × I'], ['V', 'PI', (P, I) => P / I, 'P ÷ I'], ['I', 'PV', (P, V) => P / V, 'P ÷ V'],
  ['P', 'IR', (I, R) => I * I * R, 'I² × R'], ['P', 'VR', (V, R) => V * V / R, 'V² ÷ R'],
  ['R', 'PI', (P, I) => P / (I * I), 'P ÷ I²'], ['R', 'VP', (V, P) => V * V / P, 'V² ÷ P'],
  ['V', 'PR', (P, R) => Math.sqrt(P * R), '√(P × R)'], ['I', 'PR', (P, R) => Math.sqrt(P / R), '√(P ÷ R)']];
function sClosure(k) {
  const how = {};
  for (let pass = 0; pass < 4; pass++) for (const [t, n, fn, ex] of SRULES) {
    if (k[t] !== undefined || k[n[0]] === undefined || k[n[1]] === undefined) continue;
    const v = fn(k[n[0]], k[n[1]]); if (!isFinite(v) || v <= 0) continue;
    k[t] = v; how[t] = t + ' = ' + ex + ' = ' + ex.replace(/[VIRP]/g, c => sNum(k[c])) + ' = ' + sQty(t, v);
  }
  return how;
}
const SKEY = { R: /התנגדות|[Rr]esistance/, V: /מתח|וולט(?!מטר)|[Vv]olt/, I: /עוצמ|זרם|[Cc]urrent|[Aa]mperage/, P: /הספק|[Pp]ower|[Ww]attage/ };
const SASK = /(?:^|[^א-תA-Za-z])(מהו|מהי|מה|לאיזה|לאיזו|חשב(?:ו|י)?|כמה|מצא(?:ו)?|קבע|[Ww]hat|[Cc]alculate|[Cc]ompute|[Ff]ind|[Dd]etermine|[Hh]ow)(?![א-תA-Za-z])/g;
const sIsQ = t => /\?/.test(t) || new RegExp(SASK.source).test(t);
function sAsked(text) {
  const re = new RegExp(SASK.source, 'g'); let m;
  while ((m = re.exec(text))) {
    const clause = text.slice(m.index + m[0].length - m[1].length); let best = null, bi = 1e9;
    for (const t in SKEY) { const x = clause.search(SKEY[t]); if (x >= 0 && x < bi) { bi = x; best = t; } }
    if (best) return best;
  }
  return null;
}
function sRatioPair(v) { for (let k = 1; k <= 100; k++) { const p = Math.round(v * k); if (p > 0 && Math.abs(p / k - v) < 1e-9) return [p, k]; } return null; }
function sSolveRatio(full, last) {
  const T = sAsked(last), by = {}; if (!T || T === 'P') return null;
  for (const q of sParseQ(full)) (by[q.t] = by[q.t] || []).push(q);
  const g = Object.keys(by).find(k => by[k].length >= 2 && k !== T && k !== 'P'); if (!g) return null;
  const a = by[g][0].v, b = by[g][1].v; if (!(a > 0 && b > 0)) return null;
  const inv = (T === 'I' && g === 'R') || (T === 'R' && g === 'I'), val = inv ? b / a : a / b;
  const pq = sRatioPair(val) || [parseFloat(val.toPrecision(3)), 1], [p, q] = pq, show = (x, y) => sNum(x) + ' : ' + sNum(y);
  const ans = show(p, q), cs = [show(q, p), show(p * p, q * q), show(p, p + q), show(p + q, p), show(p + 1, q), show(p, q + 1)];
  const opts = [ans]; for (const c of sShuffle(cs)) if (!opts.includes(c) && opts.length < 4) opts.push(c);
  const c3 = ['V', 'I', 'R'].find(x => x !== T && x !== g);
  const rel = inv ? g + '₂ : ' + g + '₁ = ' + show(b, a) : g + '₁ : ' + g + '₂ = ' + show(a, b);
  return { ans, num: [val], dnum: [val], opts, hintTxt: inv ? T + '₁ : ' + T + '₂ = ' + g + '₂ : ' + g + '₁' : T + '₁ : ' + T + '₂ = ' + g + '₁ : ' + g + '₂',
    steps: c3 + ' stays the same, so ' + T + ' and ' + g + ' are ' + (inv ? 'inversely' : 'directly') + ' proportional.\n' + T + '₁ : ' + T + '₂ = ' + rel + ' = ' + ans };
}
function sDistract(T, val, gv) {
  const vals = Object.values(gv).filter(x => x > 0), mist = [];
  if (vals.length >= 2) { const [a, b] = vals; mist.push(a * b, a / b, b / a); }
  const mag = T === 'I' ? [val * 1000, val / 1000, val * 10, val / 10, val * 2, val / 2] : [val * 10, val / 10, val * 2, val / 2], seen = new Set([sQty(T, val)]), out = [];
  for (const x of [...sShuffle(mist).slice(0, 2), ...sShuffle(mag), ...sShuffle(mist).slice(2), ...mag]) {
    if (!isFinite(x) || x <= 0 || (T !== 'I' && T !== 'R' && x < .1)) continue; const nn = x / sScale(T, x); if (nn < .01 || nn > 1e5) continue; const s = sQty(T, x); if (seen.has(s)) continue; seen.add(s); out.push(s); if (out.length >= 3) break;
  }
  return out;
}
function sSolveGroup(paras) {
  const last = paras[paras.length - 1], full = paras.join(' ');
  if (/יחס|[Rr]atio/.test(last)) { const r = sSolveRatio(full, last); if (r) return r; }
  const scen = [];
  paras.forEach((p, k) => {
    const qs = sParseQ(p), known = {}, given = new Set(), notes = []; let inh = null;
    for (const q of qs) if (known[q.t] === undefined) { known[q.t] = q.v; given.add(q.t); if (q.mult !== 1) notes.push(sNum(q.raw) + ' ' + q.u + ' = ' + sNum(q.v) + ' ' + SU[q.t]); }
    if (given.size === 1 && scen.length) {
      const ct = /אותו\s+(?:ה)?מתח|same voltage/.test(p) ? 'V' : /אותו\s+(?:ה)?זרם|same current/.test(p) ? 'I' : /אות[וה]\s+(?:ה)?(?:נגד|צרכן|מכשיר|גוף|מנוע|התנגדות)|same (?:resistor|resistance|device)/.test(p) ? 'R' : null, prev = scen[scen.length - 1];
      if (ct && prev.known[ct] !== undefined && !given.has(ct)) { known[ct] = prev.known[ct]; given.add(ct); inh = prev.how[ct] || null; }
    }
    if (given.size < 2) return;
    const own = Object.assign({}, known), how = sClosure(known);
    scen.push({ known, own, how, given, notes, k, inh });
  });
  if (!scen.length) return null;
  const asked = sAsked(last); let use = scen.filter(s => s.k === paras.length - 1); if (!use.length) use = scen;
  const res = [];
  for (const s of use) {
    let T = asked;
    if (!T || s.given.has(T)) { const miss = ['V', 'I', 'R'].filter(x => !s.given.has(x)); T = miss.length === 1 && s.given.size === 2 ? miss[0] : null; }
    if (!T || s.known[T] === undefined) return null;
    res.push({ s, T, val: s.known[T] });
  }
  const ds = res.map(r => sDistract(r.T, r.val, r.s.own)); if (ds.some(d => d.length < 3)) return null;
  const correct = res.map(r => sQty(r.T, r.val)), ans = correct.join(', '); let opts;
  if (res.length === 1) opts = [ans, ...ds[0]];
  else {
    const cands = [correct.slice().reverse().join(', ')];
    for (let i = 0; i < res.length; i++) { const c = correct.slice(); c[i] = ds[i][0]; cands.push(c.join(', ')); }
    cands.push(res.map((r, i) => ds[i][1]).join(', '));
    opts = [ans]; for (const c of cands) if (!opts.includes(c) && opts.length < 4) opts.push(c);
    if (opts.length < 4) return null;
  }
  const steps = res.map((r, i) => [res.length > 1 ? 'Case ' + (i + 1) + ':' : '', ...r.s.notes, r.s.inh, r.s.how[r.T] || (r.T + ' = ' + sQty(r.T, r.val))].filter(Boolean).join('\n')).join('\n\n');
  const ex = SRULES.find(x => x[0] === res[0].T && res[0].s.given.has(x[1][0]) && res[0].s.given.has(x[1][1]));
  return { ans, num: res.map(r => r.val), dnum: res.map(r => { const sc = sScale(r.T, r.val); return r.val / sc; }), opts, steps, hintTxt: ex ? res[0].T + ' = ' + ex[3] : 'Use Ohm\'s law: V = I × R' };
}
function sEvalExpr(src) {
  const toks = src.replace(/[×x*·]/g, '*').replace(/÷/g, '/').match(/\d+(?:\.\d+)?|[+\-*\/^()]/g); if (!toks || toks.join('') !== src.replace(/[×x*·]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '')) return null;
  let i = 0; const ex = () => { let v = tm(); while (toks[i] === '+' || toks[i] === '-') { const o = toks[i++], r = tm(); v = o === '+' ? v + r : v - r; } return v; }, tm = () => { let v = fc(); while (toks[i] === '*' || toks[i] === '/') { const o = toks[i++], r = fc(); v = o === '*' ? v * r : v / r; } return v; }, fc = () => { const b = bs(); if (toks[i] === '^') { i++; return Math.pow(b, fc()); } return b; }, bs = () => { const t = toks[i++]; if (t === '(') { const v = ex(); if (toks[i++] !== ')') return NaN; return v; } if (t === '-') return -bs(); return parseFloat(t); };
  const v = ex(); return i === toks.length && isFinite(v) ? v : null;
}
function sArith(p) {
  if (p.length > 90 || !(/[?=]\s*$/.test(p) || /חשב|כמה|[Cc]alculate|[Ss]olve|[Cc]ompute|[Ww]hat is|מהו|מהי/.test(p))) return null;
  const m = p.match(/\(?\s*\d+(?:\.\d+)?(?:\s*[+\-×x*·\/÷^]\s*\(?\s*\d+(?:\.\d+)?\s*\)?)+/); if (!m) return null;
  const expr = m[0].replace(/\s+/g, ''), v = sEvalExpr(expr); if (v === null) return null;
  const isInt = Number.isInteger(v), cs = [v + 1, v - 1, v + 10, v - 10, v * 2, v / 2, v * 10, v / 10].filter(x => isFinite(x) && x !== v && (!isInt || Number.isInteger(x)));
  const opts = [sNum(v)]; for (const c of sShuffle(cs)) { const s = sNum(c); if (!opts.includes(s) && opts.length < 4) opts.push(s); }
  if (opts.length < 4) return null;
  return { ans: sNum(v), num: [v], dnum: [v], opts, steps: expr + ' = ' + sNum(v), hintTxt: 'Brackets first, then powers, then × ÷, then + −' };
}
function sProblems(blocks) {
  const used = new Set(), items = [], groups = []; let cur = null, sec = '';
  blocks.forEach((b, i) => {
    const t = b[0], num = b[2] || /^\s*(?:\d{1,2}|[א-ת]|[a-zA-Z])[.)]\s/.test(t);
    if (b[1]) { sec = t; cur = null; return; }
    if (/^(שאלת בונוס|שאלה בונוס|[Bb]onus)/.test(t.trim())) { cur = null; used.add(i); return; }
    if (num || !cur || cur.closed) { cur = { idx: [], paras: [], closed: false, sec }; groups.push(cur); }
    cur.idx.push(i); cur.paras.push(t); if (sIsQ(t)) cur.closed = true;
  });
  const seen = new Set();
  for (const g of groups) {
    if (!g.closed) continue;
    const text = g.paras.join(' ');
    let r = null; if (sParseQ(text).length) r = sSolveGroup(g.paras); else if (g.paras.length === 1) r = sArith(text);
    if (!r || seen.has(text)) continue; seen.add(text);
    items.push(Object.assign({ kind: 'calc', q: g.paras.join('\n'), src: text, sec: g.sec }, r)); g.idx.forEach(i => used.add(i));
  }
  return { items, used };
}
function sNumOk(text, it) {
  const s = text.replace(/\s+/g, ' ').trim(), near = (x, y) => Math.abs(x - y) <= Math.abs(y) * .01 + 1e-12, pf = x => parseFloat(x.replace(',', '.'));
  const rt = s.match(/^(\d+(?:[.,]\d+)?)\s*[:\/÷]\s*(\d+(?:[.,]\d+)?)$/);
  if (rt) return it.num.length === 1 && near(pf(rt[1]) / pf(rt[2]), it.num[0]);
  const re = /(-?\d+(?:[.,]\d+)?)\s*([A-Za-zΩΩא-ת]*)/g, got = []; let m;
  while ((m = re.exec(s))) { const raw = pf(m[1]), ui = m[2] ? sUnitInfo(m[2]) : null; got.push({ raw, v: ui ? raw * ui.mult : null }); }
  if (got.length < it.num.length) return false;
  return it.num.every((x, i) => { const g = got[i]; return (g.v !== null && near(g.v, x)) || near(g.raw, it.dnum[i]) || near(g.raw, x); });
}

const HEDEF = /^([\u05D0-\u05EA][\u05D0-\u05EA"' \-]{1,30}?)\s+(?:הוא|היא|הם|הן|זה|זו|מוגדר כ?|מוגדרת כ?|פירושו|פירושה|נקרא|נקראת)\s+(.{15,220}?)\.?$/;
const DEFRE = /^(?:(?:An?|The)\s+)?([A-Za-z][A-Za-z0-9\-\/ ]{1,30}?)\s+(?:is|are|means|refers to|stands for|is defined as|is called)\s+(.{20,220}?)\.?$/;
function sBuild(blocks, avoid) {
  const pr = sProblems(blocks);
  const head = new Set(), freq = {};
  for (const [t, h] of blocks) { const ws = t.toLowerCase().match(/[a-z]{4,}|[\u05D0-\u05EA]{4,}/g) || []; for (const w of ws) { freq[w] = (freq[w] || 0) + 1; if (h) head.add(w); } }
  const facts = [], seen = new Set(); let sec = '';
  for (let bi = 0; bi < blocks.length; bi++) {
    const [t, h] = blocks[bi]; if (pr.used.has(bi)) continue;
    if (h) { sec = t; continue; }
    for (let sn of t.split(/(?<=[a-z0-9)\]"”%\u05D0-\u05EA][.!?])\s+(?=[A-Z0-9"“(\u05D0-\u05EA])/)) {
      sn = sn.trim().replace(/^[•\-–*]+\s*/, '').replace(/^\d+[.)]\s+(?=[A-Za-z])/, '');
      if (sn.length < 25 || sn.length > 280 || sn.split(' ').length < 4 || /\?$/.test(sn)) continue;
      const key = sn.toLowerCase(); if (seen.has(key)) continue; seen.add(key);
      facts.push({ s: sn, sec, c: sCands(sn, freq, head).map(x => avoid && avoid.has(x.txt.toLowerCase()) ? Object.assign(x, { score: x.score - 2.6 }) : x) });
    }
  }
  if (pr.items.length >= 5 && facts.length <= pr.items.length) facts.length = 0;
  const pool = { acr: new Set(), cap: new Set(), num: new Set(), low: new Set() };
  for (const f of facts) for (const c of f.c) pool[c.kind].add(c.txt);
  const items = [], defs = []; let id = 0;
  for (const f of facts) {
    const low = f.s.toLowerCase();
    const okc = f.c.filter(c => c.txt.length <= 28 && low.split(c.txt.toLowerCase()).length === 2 && c.score >= 2.3);
    if (okc.length) {
      okc.sort((a, b) => (b.score + Math.random() * .6) - (a.score + Math.random() * .6));
      const c = okc[0], d = sDist(pool, c.txt, c.kind, f.s), pre = f.s.slice(0, c.i), post = f.s.slice(c.i + c.txt.length);
      items.push({ id: ++id, kind: 'mc', pre, post, ans: c.txt, opts: d ? [c.txt, ...d] : null, src: f.s, sec: f.sec });
      if (d && Math.random() < .35) {
        const t = Math.random() < .5;
        items.push({ id: ++id, kind: 'tf', q: t ? f.s : pre + d[0] + post, ans: t ? 'True' : 'False', opts: ['True', 'False'], src: f.s, sec: f.sec });
      }
    }
    const m = f.s.match(DEFRE) || f.s.match(HEDEF);
    if (m) {
      const subj = m[1].trim(), words = subj.split(' ');
      if (words.length <= 4 && !STOP.has(words[0].toLowerCase()) && !HSTOP.has(words[0]) && (/^[A-Z]/.test(subj) || isHe(subj) || /^(An?|The)\s/.test(f.s))) {
        let def = m[2].trim().replace(new RegExp(subj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '_____');
        defs.push({ subj, def: def.charAt(0).toUpperCase() + def.slice(1) + '.', src: f.s, sec: f.sec });
      }
    }
  }
  if (defs.length >= 4) for (const d of defs) {
    const others = defs.filter(x => sNorm(x.subj) !== sNorm(d.subj)).map(x => x.subj).sort(() => Math.random() - .5), uniq = [];
    for (const o of others) if (!uniq.some(u => sNorm(u) === sNorm(o))) uniq.push(o);
    if (uniq.length >= 3) items.push({ id: ++id, kind: 'def', q: d.def, ans: d.subj, opts: [d.subj, ...uniq.slice(0, 3)], src: d.src, sec: d.sec });
  }
  for (const p of pr.items) items.push(Object.assign({}, p, { id: ++id }));
  return { items, facts: facts.length + pr.items.length, solved: pr.items.length };
}
const sShuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
function sPickItems(doc, style, len) {
  const all = sBuild(doc.blocks, doc.avoid && doc.avoid.length ? new Set(doc.avoid) : null).items;
  let pool = style === 'weak' ? all.filter(i => i.opts && doc.weak && doc.weak[i.src]) : style === 'quiz' ? all.filter(i => i.opts) : style === 'type' ? all.filter(i => (i.kind === 'mc' && i.ans.length <= 28) || i.kind === 'calc') : all.filter(i => i.kind === 'mc' || i.kind === 'def' || i.kind === 'calc');
  pool = sShuffle(pool); return len === 0 ? pool.slice(0, 80) : pool.slice(0, len);
}

/* --- screens --- */
function sMsg(t, bad) { sMsgTxt = t; const m = $('#sMsg'); if (m) { m.textContent = t; m.style.color = bad ? 'var(--hot)' : 'var(--dim)'; } }
function sMast(title, tag, backLabel, backFn) {
  const mast = sEl('header', 'mast'), l = sEl('div'), r = sEl('div', 'mast-r'), b = sEl('button', 'soundbtn'); b.type = 'button'; b.append(backLabel + ' ', sEl('kbd', '', 'esc')); b.onclick = backFn;
  l.append(sEl('h1', 'mark', title), sEl('p', 'tag', tag)); r.appendChild(b); mast.append(l, r); return mast;
}
async function sAddBlocks(name, blocks, avoid) {
  blocks = blocks.filter(b => b[0]); let total = 0; const keep = [];
  for (const b of blocks) { total += b[0].length; if (total > 150000) break; keep.push(b); }
  const r = sBuild(keep, avoid && avoid.length ? new Set(avoid) : null);
  if (r.facts < 4 || r.items.length < 3) throw new Error('I could not find enough sentences to make questions from this. It needs at least a few full sentences.');
  if (DOCS.length >= 12) throw new Error('You have 12 files already. Delete one first.');
  DOCS.unshift({ weak: {}, id: Date.now() + '' + ((Math.random() * 1e4) | 0), name: name.slice(0, 60), added: Date.now(), blocks: keep, avoid: avoid && avoid.length ? avoid : undefined, plays: 0, best: 0, q: r.items.length });
  if (!saveDocs()) { DOCS.shift(); throw new Error('Could not save the file on this device (storage is full).'); }
  P.uploads = (P.uploads || 0) + 1; save();
  return r;
}
async function sOnFiles(files) {
  for (const f of files) {
    try { sMsg('Reading ' + f.name + '...'); const blocks = await readFile(f); const r = await sAddBlocks(f.name.replace(/\.[^.]+$/, ''), blocks); sMsg('Added ' + f.name + ': ' + r.facts + ' facts, about ' + r.items.length + ' questions' + (r.solved ? ', ' + r.solved + ' of them worked problems I can solve' : '') + '.'); }
    catch (e) { sMsg(f.name + ': ' + (e.message || 'could not be read.'), true); }
  }
  sHome(true);
}
function sHome(keepMsg) {
  sView = 'home'; sRoot.textContent = '';
  sRoot.appendChild(sMast('session', 'Upload your notes, slides or a document, then play them: quiz, type the answers, or flip flashcards.', 'menu', () => setScreen('menu')));
  const msg = sEl('p', 'note'); msg.id = 'sMsg'; msg.textContent = keepMsg ? sMsgTxt : ''; sRoot.appendChild(msg);
  const list = sEl('div', 'sdocs');
  if (!DOCS.length) list.appendChild(sEl('p', 'note', 'No files yet. Add one below, or try the sample.'));
  for (const d of DOCS) {
    const row = sEl('div', 'sdoc'), info = sEl('div'), nm = sEl('b', '', d.name), mt = sEl('span', 'smeta', d.q + ' questions · played ' + d.plays + (d.plays ? ' · best ' + d.best + '%' : '') + (sWeakCount(d) ? ' · ' + sWeakCount(d) + ' weak spots' : ''));
    info.append(nm, mt);
    const go = sEl('button', 'play sm', 'Play'); go.type = 'button'; go.onclick = () => sSetup(d);
    const del = sEl('button', 'ghost sm', 'Delete'); del.type = 'button';
    del.onclick = () => { if (del.dataset.arm) { DOCS.splice(DOCS.indexOf(d), 1); saveDocs(); sMsg('Deleted ' + d.name + '.'); sHome(true); } else { del.dataset.arm = 1; del.textContent = 'Sure?'; setTimeout(() => { del.dataset.arm = ''; del.textContent = 'Delete'; }, 3000); } };
    row.append(info, go, del); list.appendChild(row);
  }
  sRoot.appendChild(list);
  const lk = sEl('div', 'spaste'), lu = sEl('input'), lf = sEl('input'), lb = sEl('button', 'ghost', 'Read the page and add it');
  lu.type = 'url'; lu.placeholder = 'Paste a link to an article or lesson, for example https://...'; lf.type = 'text'; lf.placeholder = 'Focus on (optional): a word or two, for example ARP'; lf.maxLength = 60; lb.type = 'button';
  lb.onclick = async () => { lb.disabled = true; try { sMsg('Reading the page...'); const r = await sAddUrl(lu.value, lf.value); sMsg('Added ' + r.name + ': ' + r.facts + ' facts, about ' + r.items.length + ' questions.'); } catch (e) { sMsg(e.message || 'Could not read that page.', true); } lb.disabled = false; sHome(true); };
  lu.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); lb.click(); } };
  lk.append(sEl('b', '', 'Add from a link'), lu, lf, lb, sEl('p', 'hint', 'Reads the article text, drops menus, ads and cookie notices, and keeps the parts about the page topic. The desktop app can read any public page; the browser version only works for sites that allow it.'));
  sRoot.appendChild(lk);
  const add = sEl('div', 'sadd'), drop = sEl('label', 'dropz');
  drop.append(sEl('b', '', 'Add a file'), sEl('span', '', 'Drop it here or click to choose. Works with .docx, .pptx, .odt, .odp, .txt, .md, .html, .csv. Your files stay on this device.'));
  const inp = sEl('input'); inp.type = 'file'; inp.multiple = true; inp.hidden = true; inp.accept = '.docx,.dotx,.pptx,.potx,.odt,.odp,.txt,.md,.markdown,.html,.htm,.csv,.json,.rtf,.tex,.pdf,text/*';
  inp.onchange = () => { if (inp.files.length) sOnFiles([...inp.files]); };
  drop.appendChild(inp);
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); if (e.dataTransfer.files.length) sOnFiles([...e.dataTransfer.files]); };
  const paste = sEl('div', 'spaste'), pn = sEl('input'), pt = sEl('textarea'), pb = sEl('button', 'ghost', 'Add pasted text'), sm = sEl('button', 'ghost', 'Try the sample'), sh = sEl('button', 'ghost', 'Sample (עברית)'), sc = sEl('button', 'ghost', 'Sample (problems)');
  pt.dir = 'auto'; pn.type = 'text'; pn.placeholder = 'Name for pasted text'; pn.maxLength = 60; pt.placeholder = 'Or paste text here (lecture notes, a chapter, a summary)...'; pt.rows = 4; pb.type = sm.type = sh.type = sc.type = 'button';
  pb.onclick = async () => { try { const blocks = blocksText(pt.value, 'txt'); await sAddBlocks(pn.value.trim() || 'Pasted text', blocks); sMsg('Added the pasted text.'); } catch (e) { sMsg(e.message, true); } sHome(true); };
  sm.onclick = async () => { try { await sAddBlocks('Sample: network basics', blocksText(SAMPLE, 'md')); sMsg('Sample added.'); } catch (e) { sMsg(e.message, true); } sHome(true); };
  sh.onclick = async () => { try { await sAddBlocks('דוגמה: חשמל', blocksText(SAMPLE_HE, 'md')); sMsg('Hebrew sample added.'); } catch (e) { sMsg(e.message, true); } sHome(true); };
  sc.onclick = async () => { try { await sAddBlocks('Sample: Ohm problems', blocksText(SAMPLE_CALC, 'md')); sMsg('Problem sample added.'); } catch (e) { sMsg(e.message, true); } sHome(true); };
  const row2 = sEl('div', 'srow'); row2.append(pb, sm, sh, sc); paste.append(pn, pt, row2);
  add.append(drop, paste); sRoot.appendChild(add);
}
function sSetup(doc) {
  sView = 'setup'; sDoc = doc; sRoot.textContent = '';
  sRoot.appendChild(sMast(doc.name, doc.q + ' questions can be made from this file.', 'back', sHome));
  const box = sEl('div', 'ssetup');
  const mk = (label, opts, get, set) => { const l = sEl('div', 'lbl', label), g = sEl('div', 'seg'); box.append(l, g); seg(g, opts, it => get() === it.id, it => { set(it.id); sSetup(doc); }); };
  const wn = sWeakCount(doc);
  if (sCfg.style === 'weak' && !wn) sCfg.style = 'quiz';
  mk('Style', [{ id: 'quiz', label: 'Quiz' }, { id: 'type', label: 'Type the answer' }, { id: 'cards', label: 'Flashcards' }, { id: 'weak', label: 'Weak spots' + (wn ? ' (' + wn + ')' : '') }], () => sCfg.style, v => { sCfg.style = v; P.sel.sess = sCfg; save(); });
  box.appendChild(sEl('p', 'hint', { quiz: 'Pick the right answer. Fill in blanks, match terms to descriptions and judge true or false. Press 1 to 4 to answer.', type: 'Type the missing word or term, like Wordwarden. A small typo is forgiven.', cards: 'See the prompt, flip, and say whether you knew it. Missed cards come back.', weak: 'A quiz made only from the facts you got wrong before. Get them right and they leave the list.' }[sCfg.style]));
  mk('Length', [{ id: 10, label: '10' }, { id: 20, label: '20' }, { id: 40, label: '40' }, { id: 0, label: 'Everything' }], () => sCfg.len, v => { sCfg.len = v; P.sel.sess = sCfg; save(); });
  const go = sEl('button', 'play', 'Start '); go.type = 'button'; go.append(sEl('kbd', '', 'enter')); go.onclick = sStart; box.appendChild(go);
  sRoot.appendChild(box);
}
function sWeakCount(doc) { return Object.keys(doc.weak || {}).length; }
function sStart() {
  const items = sPickItems(sDoc, sCfg.style, sCfg.len);
  if (items.length < 3) { sSetup(sDoc); const h = sEl('p', 'note', 'This file does not have enough material for that style. Try Quiz.'); h.style.color = 'var(--hot)'; sRoot.appendChild(h); return; }
  sRun = { weakRun: sCfg.style === 'weak', style: sCfg.style === 'weak' ? 'quiz' : sCfg.style, queue: items, i: 0, total: items.length, correct: 0, wrong: 0, combo: 0, best: 0, xpRaw: 0, missed: [], rev: false, retried: new Set(), hint: false, ended: false };
  sView = 'play'; sShow();
}
function sBar() {
  const r = sRun, top = sEl('div', 'stop'), q = sEl('button', 'ghost sm', 'End'); q.type = 'button'; q.onclick = () => sFinish(false);
  const stats = sEl('div', 'sstats');
  stats.innerHTML = '';
  for (const [k, v] of [['card', Math.min(r.i + 1, r.queue.length) + '/' + r.queue.length], ['right', r.correct], ['combo', r.combo], ['xp', Math.round(r.xpRaw)]]) { const s = sEl('span'); s.append(k + ' ', sEl('b', '', String(v))); stats.appendChild(s); }
  top.append(q, stats);
  const bar = sEl('div', 'bar boss'), fill = sEl('i'); fill.style.width = (Math.max(0, r.queue.length - r.i) / Math.max(1, r.queue.length) * 100) + '%'; bar.appendChild(fill);
  const wrap = sEl('div'); wrap.append(top, bar); return wrap;
}
function sShow() {
  const r = sRun, it = r.queue[r.i]; sRoot.textContent = ''; r.rev = false; r.hint = false;
  sRoot.appendChild(sBar());
  const card = sEl('div', 'qcard');
  if (it.sec) card.appendChild(sEl('div', 'qsec', it.sec));
  if (it.kind === 'calc') card.appendChild(sEl('div', 'qsec', 'Solve it'));
  if (it.kind === 'mc') { const q = sEl('p', 'qtext'); q.append(it.pre, sEl('span', 'blank', r.style === 'type' ? '        ' : '_____'), it.post); q.id = 'sQ'; card.appendChild(q); }
  else card.appendChild(sEl('p', 'qtext', (it.kind === 'def' ? 'Which term matches this description?\n\n' : it.kind === 'tf' ? 'True or false?\n\n' : '') + (it.kind === 'calc' ? it.q.replace(new RegExp(SQ_RE.source, 'g'), '\u2066$&\u2069') : it.q)));
  const body = sEl('div', 'qbody'); card.appendChild(body); sRoot.appendChild(card);
  const fb = sEl('div', 'qfb'); fb.id = 'sFb'; sRoot.appendChild(fb);
  if (r.style === 'quiz') {
    it.shown = it.kind === 'tf' ? it.opts.slice() : sShuffle(it.opts);
    it.shown.forEach((o, n) => { const b = sEl('button', 'opt'); b.type = 'button'; b.append(sEl('kbd', '', String(n + 1)), o); b.onclick = () => sAnswer(n); body.appendChild(b); });
  } else if (r.style === 'type') {
    const inp = sEl('input', 'tin'); inp.type = 'text'; inp.id = 'sTypeIn'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.placeholder = it.kind === 'calc' ? 'Type your answer (units are optional)' : 'Type the missing ' + (/^\d/.test(it.ans) ? 'number' : 'word or term') + ' (' + it.ans.length + ' characters)';
    const hb = sEl('button', 'ghost sm', 'Hint'); hb.type = 'button'; hb.onclick = () => { if (it.kind === 'calc') { r.hint = true; let hh = $('#sHint'); if (!hh) { hh = sEl('p', 'hint'); hh.id = 'sHint'; body.appendChild(hh); } hh.textContent = 'Formula: ' + it.hintTxt; inp.focus(); return; } r.hint = true; inp.value = it.ans.slice(0, Math.max(1, Math.ceil(it.ans.length / 4))); inp.focus(); };
    const ok = sEl('button', 'play sm', 'Check'); ok.type = 'button'; ok.onclick = () => sAnswer(inp.value);
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (r.rev) sNext(); else sAnswer(inp.value); } };
    const row = sEl('div', 'srow'); row.append(inp, hb, ok); body.appendChild(row); setTimeout(() => inp.focus(), 30);
  } else {
    const fl = sEl('button', 'play', 'Show answer '); fl.type = 'button'; fl.append(sEl('kbd', '', 'space')); fl.onclick = sReveal; body.appendChild(fl);
  }
}
const sTypoOk = (a, b) => { a = sNorm(a); b = sNorm(b); if (a === b) return true; if (b.length < 7 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); };
function sGrade(ok, it) {
  const r = sRun; r.rev = true;
  sDoc.weak = sDoc.weak || {};
  if (!ok) sDoc.weak[it.src] = (sDoc.weak[it.src] || 0) + 1;
  else if (sDoc.weak[it.src] && !r.missed.some(m => m.id === it.id)) { sDoc.weak[it.src]--; if (sDoc.weak[it.src] <= 0) delete sDoc.weak[it.src]; }
  if (ok && it.kind === 'calc') P.sessCalc = (P.sessCalc || 0) + 1;
  if (ok) { r.correct++; r.combo++; r.best = Math.max(r.best, r.combo); r.xpRaw += ({ quiz: 10, type: 15, cards: 5 }[r.style]) * (1 + Math.min(r.combo, 20) * .04) * (r.hint ? .5 : 1); sfx.key(r.combo); }
  else { r.wrong++; r.combo = 0; if (!r.missed.some(m => m.id === it.id)) r.missed.push(it); sfx.miss(); if (!r.retried.has(it.id)) { r.retried.add(it.id); r.queue.push(Object.assign({}, it)); } }
}
function sFeedback(ok, it, shownAns) {
  const fb = $('#sFb'); fb.textContent = ''; fb.className = 'qfb ' + (ok ? 'good' : 'bad');
  fb.appendChild(sEl('b', '', ok ? 'Correct' : 'Not quite' + (shownAns ? ': ' + shownAns : '')));
  const src = sEl('p', 'qsrc'); src.append(it.kind === 'calc' ? 'Worked solution:\n' : 'From your file: ');
  if (it.kind === 'calc') { src.style.whiteSpace = 'pre-wrap'; src.append(it.steps); } else if (it.kind === 'mc') { src.append(it.pre, sEl('strong', '', it.ans), it.post); } else src.append(it.src);
  fb.appendChild(src);
  const nx = sEl('button', 'play sm'); nx.type = 'button'; nx.append(sRun.i + 1 >= sRun.queue.length ? 'Finish ' : 'Next ', sEl('kbd', '', 'enter')); nx.onclick = sNext; fb.appendChild(nx);
  const blank = $('#sQ .blank'); if (blank && it.kind === 'mc') { blank.textContent = it.ans; blank.classList.add(ok ? 'ok' : 'no'); }
}
function sAnswer(v) {
  const r = sRun, it = r.queue[r.i]; if (r.rev) return;
  if (r.style === 'quiz') {
    const ok = it.shown[v] === it.ans; sGrade(ok, it);
    document.querySelectorAll('.opt').forEach((b, n) => { b.disabled = true; if (it.shown[n] === it.ans) b.classList.add('ok'); else if (n === v) b.classList.add('no'); });
    sFeedback(ok, it, ok ? '' : it.ans);
  } else if (r.style === 'type') {
    if (!String(v).trim()) return;
    const ok = it.kind === 'calc' ? sNumOk(String(v), it) : sTypoOk(String(v), it.ans); sGrade(ok, it); $('#sTypeIn').readOnly = true; sFeedback(ok, it, ok ? '' : it.ans);
  }
  const t = $('.sstats'); if (t) { const nb = sBar().firstChild.lastChild; t.replaceWith(nb); }
}
function sReveal() {
  const r = sRun, it = r.queue[r.i]; if (r.rev) return; r.rev = true;
  const body = $('.qbody'); body.textContent = '';
  const a = sEl('div', 'ans', it.ans); body.appendChild(a);
  const blank = $('#sQ .blank'); if (blank) { blank.textContent = it.ans; blank.classList.add('ok'); }
  const src = sEl('p', 'qsrc'); if (it.kind === 'calc') { src.style.whiteSpace = 'pre-wrap'; src.append('Worked solution:\n' + it.steps); } else src.append('From your file: ', it.src); body.appendChild(src);
  const row = sEl('div', 'srow'), yes = sEl('button', 'play sm'), no = sEl('button', 'ghost sm');
  yes.type = no.type = 'button'; yes.append('I knew it ', sEl('kbd', '', '1')); no.append('Again ', sEl('kbd', '', '2'));
  yes.onclick = () => sCard(true); no.onclick = () => sCard(false); row.append(yes, no); body.appendChild(row);
}
function sCard(ok) { const r = sRun, it = r.queue[r.i]; if (!r.rev) return; sGrade(ok, it); sNext(); }
function sNext() { const r = sRun; if (!r.rev) return; r.i++; if (r.i >= r.queue.length) sFinish(true); else sShow(); }
function sFinish(victory) {
  const r = sRun; if (!r || r.ended) return; r.ended = true; sView = 'end';
  const tot = r.correct + r.wrong, acc = tot ? r.correct / tot * 100 : 0, L0 = levelFor(P.xp).level;
  let xp = r.xpRaw + (victory && tot ? 20 + (acc >= 90 ? 20 : 0) : 0);
  let gly = r.correct * (r.style === 'cards' ? .5 : 1) + (victory && tot ? 5 + (acc >= 90 ? 5 : 0) : 0);
  const dn = dayNum(); if (r.correct > 0 && P.last !== dn) { P.streak = P.last === dn - 1 ? (P.streak || 0) + 1 : 1; P.last = dn; }
  const sMul = 1 + Math.min(.3, .05 * Math.max(0, streakNow() - 1));
  xp = Math.round(xp * (1 + .08 * perkRank('greed')) * sMul); gly = Math.round(gly * (1 + .1 * perkRank('prospector')));
  if (tot > 0) { P.sessions = (P.sessions || 0) + 1; P.sessCorrect = (P.sessCorrect || 0) + r.correct; if (r.weakRun && victory) P.sessWeak = 1; if (victory && r.wrong === 0 && r.total >= 10) P.sessPerfect = 1; sDoc.plays++; sDoc.best = Math.max(sDoc.best, Math.round(acc)); saveDocs(); }
  const got = []; if (tot > 0) for (const f of FEATS) if (f.sess && !P.feats[f.id] && f.test()) { P.feats[f.id] = 1; got.push(f); xp += f.xp; gly += Math.round(f.xp / 5); }
  P.xp += xp; P.glyphs = (P.glyphs || 0) + gly; save(); pushScore();
  const L1 = levelFor(P.xp).level;
  sRoot.textContent = '';
  sRoot.appendChild(sMast('session done', sDoc.name, 'menu', () => setScreen('menu')));
  const card = sEl('div', 'qcard end'), grid = sEl('div', 'sgrid');
  for (const [k, v] of [['accuracy', Math.round(acc) + '%'], ['right', r.correct + '/' + tot], ['best combo', r.best], ['xp', '+' + fmtNum(xp)], ['glyphs', '+' + fmtNum(gly)]]) { const c = sEl('div', 'scell'); c.append(sEl('span', '', k), sEl('b', '', String(v))); grid.appendChild(c); }
  card.appendChild(grid);
  if (!victory) card.appendChild(sEl('p', 'note', 'You ended early, so only what you answered counts.'));
  if (L1 > L0) card.appendChild(sEl('p', 'lvl', 'Level ' + L1 + ' · ' + rankFor(L1)));
  for (const f of got) card.appendChild(sEl('p', 'feat', 'Feat: ' + f.name + ' +' + f.xp + ' xp'));
  if (r.missed.length) {
    card.appendChild(sEl('p', 'eyebrow', 'Review these · ' + r.missed.length));
    const ul = sEl('ul', 'rev');
    for (const it of r.missed.slice(0, 8)) { const li = sEl('li'); li.dir = 'auto'; if (it.kind !== 'tf') li.append(sEl('b', '', it.ans), ' '); li.append(it.src); ul.appendChild(li); }
    card.appendChild(ul);
  }
  const row = sEl('div', 'srow'), again = sEl('button', 'play', 'Again '), other = sEl('button', 'ghost', 'Files'), mn = sEl('button', 'ghost', 'Menu');
  again.type = other.type = mn.type = 'button'; again.append(sEl('kbd', '', 'enter')); again.onclick = sStart; other.onclick = () => sHome(); mn.onclick = () => setScreen('menu');
  row.append(again, other, mn); card.appendChild(row); sRoot.appendChild(card);
}
function sessKey(e) {
  const tag = e.target && e.target.tagName, typing = tag === 'INPUT' || tag === 'TEXTAREA';
  if (e.key === 'Escape') { e.preventDefault(); if (typing && sView !== 'play') e.target.blur(); else if (sView === 'play') sFinish(false); else if (sView === 'setup' || sView === 'end') sHome(); else setScreen('menu'); return; }
  if (typing) return;
  if (sView === 'setup' && e.key === 'Enter') { e.preventDefault(); sStart(); return; }
  if (sView === 'end' && e.key === 'Enter') { e.preventDefault(); sStart(); return; }
  if (sView !== 'play' || !sRun) return;
  const r = sRun, it = r.queue[r.i]; if (!it) return;
  if (r.rev && (e.key === 'Enter' || (e.key === ' ' && r.style !== 'cards')) && r.style !== 'cards') { e.preventDefault(); sNext(); return; }
  if (r.style === 'quiz' && !r.rev && /^[1-4]$/.test(e.key) && it.shown[+e.key - 1] !== undefined) { e.preventDefault(); sAnswer(+e.key - 1); return; }
  if (r.style === 'quiz' && !r.rev && it.kind === 'tf' && /^[tf]$/i.test(e.key)) { e.preventDefault(); sAnswer(e.key.toLowerCase() === 't' ? 0 : 1); return; }
  if (r.style === 'cards') {
    if (!r.rev && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); sReveal(); }
    else if (r.rev && (e.key === '1' || e.key === 'ArrowRight' || e.key === 'Enter')) { e.preventDefault(); sCard(true); }
    else if (r.rev && (e.key === '2' || e.key === 'ArrowLeft')) { e.preventDefault(); sCard(false); }
  }
}

/* forge */
let resetArmed = false;
function renderForge() {
  const L = curLevel(), box = $('#perks'); box.textContent = '';
  $('#forgeTag').innerHTML = ''; const bal = document.createElement('span'); bal.className = 'glybal'; bal.textContent = '◆ ' + fmtNum(P.glyphs || 0) + ' glyphs';
  $('#forgeTag').append(bal, document.createTextNode('  ·  Earn glyphs from kills, waves, level-ups, feats and daily quests. Higher ranks need a higher level.'));
  $('#forgeReset').textContent = resetArmed ? 'confirm: refund all' : 'reset perks';
  for (const pk of PERKS) {
    const rk = perkRank(pk.id), d = document.createElement('div');
    const locked = L < pk.lvl, maxed = rk >= pk.max;
    d.className = 'entry perk' + (locked ? ' locked' : '') + (maxed ? ' maxed' : '');
    const head = document.createElement('div'); head.className = 'ew';
    const b = document.createElement('b'); b.textContent = pk.name; b.style.fontFamily = 'var(--display)';
    const ps = document.createElement('span'); ps.className = 'pos'; ps.textContent = locked ? 'unlocks at Lv ' + pk.lvl : 'rank ' + rk + '/' + pk.max;
    head.append(b, ps);
    const pips = document.createElement('div'); pips.className = 'pips';
    for (let i = 1; i <= pk.max; i++) { const x = document.createElement('i'); if (i <= rk) x.className = 'on'; pips.appendChild(x); }
    const cur = document.createElement('p'); cur.textContent = rk ? pk.desc(rk) : 'Not learned yet.';
    d.append(head, pips, cur);
    if (!maxed) {
      const nx = document.createElement('p'); nx.className = 'next'; nx.textContent = 'Next: ' + pk.desc(rk + 1); d.appendChild(nx);
      const n = rk + 1, need = perkNeed(pk, n), cost = perkCost(pk, n), btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'buy';
      if (L < need) { btn.disabled = true; btn.textContent = 'Needs Lv ' + need; }
      else if ((P.glyphs || 0) < cost) { btn.disabled = true; btn.textContent = '◆ ' + fmtNum(cost) + ' · need ' + fmtNum(cost - (P.glyphs || 0)) + ' more'; }
      else { btn.textContent = 'Upgrade ◆ ' + fmtNum(cost); btn.addEventListener('click', () => { P.glyphs -= cost; P.perks[pk.id] = n; resetArmed = false; save(); sfx.disc(); renderForge(); }); }
      d.appendChild(btn);
    }
    box.appendChild(d);
  }
}
$('#sessBtn') && $('#sessBtn').addEventListener('click', () => setScreen('session'));
$('#forgeBtn') && $('#forgeBtn').addEventListener('click', () => { resetArmed = false; setScreen('forge'); });
$('#forgeBack').addEventListener('click', () => setScreen('menu'));
$('#forgeReset').addEventListener('click', () => {
  if (!resetArmed) { resetArmed = true; renderForge(); setTimeout(() => { if (resetArmed) { resetArmed = false; if (screen === 'forge') renderForge(); } }, 4000); return; }
  let refund = 0; for (const pk of PERKS) for (let n = 1; n <= perkRank(pk.id); n++) refund += perkCost(pk, n);
  P.glyphs = (P.glyphs || 0) + refund; P.perks = {}; resetArmed = false; save(); renderForge();
});

/* lexicon */
let bookCat = 'all', bookState = 'all', bookQ = '', bookTimer = 0, bookSort = 'az';
function lexCounts(cat) {
  const words = cat === 'all' ? Object.keys(LEX) : LEXCATS[cat].words; let f = 0;
  for (const w of words) if (P.lex[w] && P.lex[w][1] > 0) f++;
  return [f, words.length];
}
function renderBook() {
  const [F, T] = lexCounts('all');
  $('#bookTag').textContent = F + ' of ' + T + ' words discovered · ' + lexMastered() + ' mastered. Pop a word ten times to master it.';
  $('#bookBar').style.width = (F / T * 100).toFixed(1) + '%';
  const cats = [{ id: 'all', label: 'All ' + F + '/' + T }].concat(Object.entries(LEXCATS).map(([id, c]) => { const [f, t] = lexCounts(id); return { id, label: c.name + ' ' + f + '/' + t }; }));
  seg($('#bookCat'), cats, it => it.id === bookCat, it => { bookCat = it.id; renderBook(); });
  seg($('#bookSort'), [{ id: 'az', label: 'A to Z' }, { id: 'pops', label: 'Most popped' }, { id: 'recent', label: 'Newest' }, { id: 'weak', label: 'Needs review' }], it => it.id === bookSort, it => { bookSort = it.id; renderBook(); });
  seg($('#bookState'), [{ id: 'all', label: 'All' }, { id: 'found', label: 'Discovered' }, { id: 'unfound', label: 'Undiscovered' }], it => it.id === bookState, it => { bookState = it.id; renderBook(); });
  renderEntries();
}
function renderEntries() {
  const q = bookQ.trim().toLowerCase(), box = $('#entries'), frag = document.createDocumentFragment();
  const words = (bookCat === 'all' ? Object.keys(LEX) : LEXCATS[bookCat].words).slice().sort((a, b) => (/^[a-z]/.test(b) - /^[a-z]/.test(a)) || a.localeCompare(b));
  if (bookSort === 'pops') words.sort((a, b) => ((P.lex[b] || [0, 0])[1]) - ((P.lex[a] || [0, 0])[1]));
  else if (bookSort === 'recent') words.sort((a, b) => ((P.lex[b] || [0, 0, 0])[2] || 0) - ((P.lex[a] || [0, 0, 0])[2] || 0));
  else if (bookSort === 'weak') words.sort((a, b) => ((P.weak && P.weak[b]) || 0) - ((P.weak && P.weak[a]) || 0));
  let n = 0;
  for (const w of words) {
    const e = P.lex[w] || [0, 0, 0], found = e[1] > 0;
    if ((bookState === 'found' && !found) || (bookState === 'unfound' && found)) continue;
    if (q && !(w.toLowerCase().includes(q) || (found && (LEX[w].def + ' ' + (LEX[w].where || '') + ' ' + (LEX[w].ex || '')).toLowerCase().includes(q)))) continue;
    n++; frag.appendChild(entryEl(w, e, found));
  }
  box.textContent = '';
  if (!n) { const d = document.createElement('p'); d.className = 'empty'; d.textContent = bookState === 'found' && !q ? 'Nothing discovered here yet. Pop a mob to add its word.' : 'No words match.'; box.appendChild(d); }
  else box.appendChild(frag);
}
function entryEl(w, e, found) {
  const L = LEX[w], d = document.createElement('div');
  d.className = 'entry ' + (found ? 'found' + (e[1] >= 10 ? ' mastered' : '') : 'unfound');
  const head = document.createElement('div'); head.className = 'ew';
  const study = L.pos === 'cmd' || L.pos === 'term' || L.pos === 'formula';
  const b = document.createElement('b'); b.textContent = found ? w : study ? w.split(' ')[0] + ' …' : w[0] + ' ' + '·'.repeat(w.length - 1);
  const ps = document.createElement('span'); ps.className = 'pos'; ps.textContent = found || study ? posName(L.pos) : w.length + ' letters';
  head.append(b, ps);
  const body = document.createElement('p');
  body.textContent = found ? L.def : e[0] ? 'You have met this word ' + e[0] + ' time' + (e[0] > 1 ? 's' : '') + ' but never popped it.' : 'Undiscovered. Pop it in a run to reveal its meaning.';
  if (found && L.where) { const wh = document.createElement('div'); wh.className = 'wh'; wh.textContent = 'Used in: ' + L.where; const ex = document.createElement('code'); ex.className = 'exb'; ex.textContent = L.ex; d.append(head, body, wh, ex); }
  else d.append(head, body);
  const ec = document.createElement('div'); ec.className = 'ec';
  const sp = t => { const x = document.createElement('span'); x.textContent = t; return x; };
  if (found) {
    if (P.weak && P.weak[w]) ec.append(sp('needs review ×' + P.weak[w]));
    ec.append(sp('popped ×' + e[1]), sp('seen ×' + e[0]), sp(e[1] >= 10 ? '★ mastered' : (10 - e[1]) + ' to master'));
    if (e[2]) ec.append(sp('found ' + new Date(e[2]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })));
  }
  ec.append(sp((wordCats[w] || []).map(c => LEXCATS[c].name).join(' · ')));
  d.append(ec); return d;
}
$('#bookBtn') && $('#bookBtn').addEventListener('click', () => setScreen('book'));
$('#bookBack').addEventListener('click', () => setScreen('menu'));
$('#rBook').addEventListener('click', () => { run = null; setScreen('book'); });
$('#bookSearch').addEventListener('input', e => { bookQ = e.target.value; clearTimeout(bookTimer); bookTimer = setTimeout(renderEntries, 120); });

/* loop */
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  if (screen === 'game' && run) {
    if (run.resume > 0 && !run.paused) run.resume -= dt; else if (!run.paused) update(dt);
    if (CW) { draw(); hud(); } else resize();
  }
  requestAnimationFrame(loop);
}

applyTheme(); setupLauncher(); typeMark(); renderMenu(); renderPanel(); renderLauncherLeaderboard(); initCloud(); renderTip(); renderSave(); renderStudyDecks();
const tutorialKey = 'wordwarden.tutorial.done';
const tutorialCard = $('#tutorialCard');
let showTutorial = true;
try { showTutorial = localStorage.getItem(tutorialKey) !== '1'; } catch (e) {}
const dismissTutorial = () => {
  if (tutorialCard) tutorialCard.hidden = true;
  $('#tutorialModal').hidden = true;
  try { localStorage.setItem(tutorialKey, '1'); } catch (e) {}
};
const beginQuickPlay = () => {
  let show = true;
  try { show = localStorage.getItem(tutorialKey) !== '1'; } catch (e) {}
  if (show) {
    $('#tutorialModal').hidden = false;
    tutorialCard.hidden = false;
    return;
  }
  startQuickPlay();
};
if (tutorialCard) tutorialCard.hidden = !showTutorial;
$('#tutorialDismiss') && ($('#tutorialDismiss').onclick = dismissTutorial);
$('#tutorialPlay') && ($('#tutorialPlay').onclick = () => {
  dismissTutorial();
  startQuickPlay();
});
$('#quickStart').addEventListener('click', beginQuickPlay);
$('#studyRun').addEventListener('click', () => setScreen('study'));
$('#customRun').addEventListener('click', () => setScreen('custom'));
$('#studyConfigure').addEventListener('click', configureStudyDeck);
$('#studyStart').addEventListener('click', startStudyDeck);
$('#studyBack').addEventListener('click', () => setScreen('menu'));
$('#customBack').addEventListener('click', () => setScreen('menu'));
$('#progressBack').addEventListener('click', () => setScreen('menu'));
$('#settingsBack').addEventListener('click', () => setScreen('menu'));
$('#navLeaderboard').addEventListener('click', openLeaderboard);
$('#navProgress').addEventListener('click', () => setScreen('progress'));
$('#navForge').addEventListener('click', () => { resetArmed = false; setScreen('forge'); });
$('#navLexicon').addEventListener('click', () => setScreen('book'));
$('#navSession').addEventListener('click', () => setScreen('session'));
$('#navSettings').addEventListener('click', () => setScreen('settings'));
$('#viewLeaderboard').addEventListener('click', openLeaderboard);
$('#leaderboardClose').addEventListener('click', () => { $('#leaderboardModal').hidden = true; });
$('#launcherCallsign').addEventListener('input', e => {
  P.name = e.target.value.replace(/[^\w \-.]/g, '').slice(0, 16); save();
  $('#callsign').value = P.name;
});
$('#launcherCallsign').addEventListener('change', () => pushScore());
requestAnimationFrame(loop);
if (location.hash === '#debug') window.__ww = { blocksHtml: blocksHtmlPage, get run() { return run; }, get sRun() { return sRun; }, P, sBuild, blocksText, SAMPLE, DOCS, unzip, readFile, get LEX() { return LEX; }, FEATS, PERKS, MODES, DIFFS, CATS, MUTS, defaults, adminMax, levelFor, mutMax, curLevel, startGame, onChar, fireNova, endRun, showResults };
})();
