// src/app/(portal)/layout.tsx
"use client";

import {
  Container, Row, Col, Nav, Button, Navbar, Dropdown,
  Modal
} from "react-bootstrap";
import { useSession, signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import React from "react";
import UserModalComponent from "@/components/UserModalComponent";
import AccountModalComponent from "@/components/AccountModalComponent";
import PaymentTermComponent from "@/components/PaymentTermComponent";
import ItemModalComponent from "@/components/ItemModalComponent";
import VendorModalComponent from "@/components/VendorModalComponent";
import { useAutoSignOut } from "@/hooks/useAutoSignOut";

export default function PortalLayout({ children }: { children: React.ReactNode }) {

  useAutoSignOut();
  const { data: session } = useSession() as { data: Session | null };
  const router = useRouter();
  const pathname = usePathname();

  // UserModal
  const [showUserModal, setShowUserModal] = useState(false);
  
  // AccountModal
  const [showAccountModal, setShowAccountModal] = useState(false);
  
  // AccountModal
  const [showPamentTermModal, setShowPamentTermModal] = useState(false);
  
  // ItemModal
  const [showItemModal, setShowItemModal] = useState(false);
  
  // VendorModal
  const [showVendorModal, setShowVendorModal] = useState(false);

  const navItems = [
    { name: "Dashboard", href: "/dashboard" },
    // { name: "Inventory Performance", href: "/inventory-performance" },
    { name: "Purchase Orders", href: "/purchase-orders" },
    // { name: "Purchase Order Lots", href: "/purchase-order-lots" },
    { name: "Transactions", href: "/transactions" },
    // { name: "Inventory Transactions", href: "/inventory-transactions" },
    { name: "Reporting", href: "/reporting" },
    { name: "Amazon CTO", href: "/amazon-cto" },
  ];

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.replace("/auth/login");
  };

  return (
    <>
      {/* MAIN LAYOUT */}
      <Container fluid className="vh-100 d-flex flex-column p-0">
        <Navbar bg="white" expand="sm" className="border-bottom px-3 shadow-sm">
          <Navbar.Brand className="fw-bold text-primary">Simple</Navbar.Brand>
          <div className="ms-auto d-flex align-items-center gap-3">
            <Dropdown align="end">
              <Dropdown.Toggle variant="outline-secondary" size="sm" id="user-dropdown" className="d-flex align-items-center gap-2">
                <span className="text-muted small">{session?.user?.name || "User"}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Header>
                  Signed in as <strong>{session?.user?.email || "unknown"}</strong>
                </Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => setShowUserModal(true)}>Manage Users</Dropdown.Item>
                <Dropdown.Item onClick={() => setShowAccountModal(true)}>Mange Accounts</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => setShowPamentTermModal(true)}>Mange Payment Terms</Dropdown.Item>
                <Dropdown.Item onClick={() => setShowVendorModal(true)}>Mange Vendors</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => setShowItemModal(true)}>Mange Items</Dropdown.Item>
                <Dropdown.Item onClick={() =>console.log('Manage Item Types needs a method.')}>Manage Item Types</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item >Settings</Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="text-danger">
                  Sign out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </Navbar>

        <Row className="flex-grow-1 m-0">
          <Col xs={3} md={2} className="bg-light border-end p-0 d-flex flex-column">
            <Nav className="flex-column p-2">
              {navItems.map((item) => (
                <Nav.Item key={item.name}>
                  <Link
                    href={item.href}
                    className={`nav-link px-3 py-2 ${pathname === item.href ? "active fw-semibold" : ""}`}
                  >
                    {item.name}
                  </Link>
                </Nav.Item>
              ))}
            </Nav>
          </Col>
          <Col xs={9} md={10} className="p-4 overflow-auto bg-white">
            {children}
          </Col>
        </Row>
      </Container>

      <UserModalComponent show={showUserModal} onHide={() => setShowUserModal(false)} />
      <AccountModalComponent show={showAccountModal} onHide={() => setShowAccountModal(false)} />
      <PaymentTermComponent show={showPamentTermModal} onHide={() => setShowPamentTermModal(false)} />
      <ItemModalComponent show={showItemModal} onHide={() => setShowItemModal(false)} />
      <VendorModalComponent show={showVendorModal} onHide={() => setShowVendorModal(false)} />
    </>
  );
}