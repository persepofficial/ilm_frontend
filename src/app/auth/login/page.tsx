"use client";

import { signIn,useSession } from "next-auth/react";
import Image from "next/image";
import { Container, Row, Col, Button, Card } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { useEffect } from "react";


export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  if (status === "loading") return <p>Loading...</p>;
  if (status === "authenticated") return null;
  return (
    <Container fluid className="vh-100 p-0">
      <Row className="h-100 g-0">
        {/* Left panel */}
        <Col
          lg={5}
          className="d-none d-lg-flex bg-dark-custom text-white align-items-center justify-content-center flex-column text-center p-5"
        >
          <div className="mb-4" >
            {/* <Image alt="ILM Logo" src="/ilm-logo.png" width={400} height={80} /> */}
            <Image
              alt="ILM Logo"
              src="/ilm-logo.png"
              fill={false}
              width={0}
              height={0}
              sizes="100vw"
              style={{ width: "100%", height: "auto", objectFit: "contain" }}
            />
          </div>
          {/* <div className="text-uppercase small fw-semibold text-gold letter-spacing mb-1">
            Ideal Living
          </div> */}
          <h1 className="fw-light display-5 mb-2">Operations & Procurement Portal</h1>
          <p className="fs-6 text-white-50">Login to access your dashboard</p>
        </Col>

        {/* Right panel */}
        <Col
          xs={12}
          lg={7}
          className="d-flex flex-column align-items-center justify-content-center bg-white text-center"
        >
          <div style={{ maxWidth: "800px" }}>
            <h4 className="fw-semibold mb-3">Login</h4>
            <p className="text-muted mb-4">
              Welcome back. Please use Azure AD to login. Click the button below to continue.
            </p>
            <Button
              variant="dark"
              size="lg"
              className="d-flex align-items-center justify-content-center gap-2 px-4 py-2 mx-auto rounded-3"
              onClick={() => signIn("azure-ad")}
            >
              <Image
                src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg"
                alt="Microsoft logo"
                width={18}
                height={18}
              />
              <span>Sign in with Microsoft</span>
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
}
