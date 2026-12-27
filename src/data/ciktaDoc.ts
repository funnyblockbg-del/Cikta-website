export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'code'; lang: string; text: string; caption?: string }
  | { kind: 'callout'; variant: 'note' | 'warning' | 'info'; title: string; text: string }
  | { kind: 'h3'; text: string };

export type Section = {
  id: string;
  num: string;
  title: string;
  blocks: Block[];
};

export const docMeta = {
  title: 'CIKTA',
  subtitle: 'Secure Cryptographic Platform — Project Documentation',
  status: 'Architecture and API design specification',
  version: '0.1.0-draft',
  audience: 'Security architects, software engineers, reviewers, and integrators',
  updated: 'December 2026',
};

export const sections: Section[] = [
  {
    id: 'overview',
    num: '1',
    title: 'Project Overview',
    blocks: [
      { kind: 'h3', text: '1.1 Purpose' },
      {
        kind: 'p',
        text: 'CIKTA is a proposed cryptographic platform for protecting information with modern authenticated encryption, post-quantum cryptographic algorithms, carefully managed keys, and explicit security boundaries.',
      },
      {
        kind: 'p',
        text: 'Its design combines established cryptographic standards rather than inventing new cryptographic primitives. The platform is intended to provide a consistent interface for:',
      },
      {
        kind: 'list',
        items: [
          'Establishing shared secrets using hybrid key encapsulation.',
          'Authenticating identities and signed data.',
          'Encrypting and decrypting application data.',
          'Managing key lifecycles and key versions.',
          'Validating structured inputs and cryptographic metadata.',
          'Reporting failures without disclosing secrets.',
        ],
      },
      {
        kind: 'callout',
        variant: 'note',
        title: 'Document status',
        text: 'CIKTA is a design specification, not a claim of completed or independently validated software.',
      },
      { kind: 'h3', text: '1.2 Design goals' },
      {
        kind: 'table',
        headers: ['Goal', 'Meaning'],
        rows: [
          ['Confidentiality', 'Protected data should be readable only by authorized recipients.'],
          ['Integrity', 'Unauthorized changes to protected data must be detected.'],
          ['Authenticity', 'Applications must be able to establish who or what produced authenticated information.'],
          ['Post-quantum transition', 'Support standardized post-quantum algorithms alongside established classical algorithms.'],
          ['Fail-closed behavior', 'If a required security check fails, the operation must not produce an accepted result.'],
          ['Key separation', 'Keys used for different purposes must remain distinct.'],
          ['Auditable behavior', 'Security-relevant decisions and lifecycle events must be reviewable without logging secrets.'],
          ['Interoperability', 'Versioned formats and explicit algorithm identifiers support controlled integration.'],
          ['Maintainability', 'Algorithms and protocol versions must be replaceable through reviewed, versioned changes.'],
        ],
      },
      { kind: 'h3', text: '1.3 Threat model summary' },
      {
        kind: 'p',
        text: 'CIKTA is designed to reduce risks from unauthorized access to stored or transmitted data, message modification, impersonation, replay of previously accepted messages, accidental key reuse, and misuse of cryptographic APIs.',
      },
      {
        kind: 'p',
        text: 'The design assumes that:',
      },
      {
        kind: 'list',
        items: [
          'The operating system, hardware, and trusted execution environment are maintained and configured appropriately.',
          'Applications correctly authenticate users, services, and recipient identities.',
          'Private keys and credentials are handled by approved key-storage facilities.',
          'Integrators follow the documented API contracts and do not bypass required validation.',
          'Cryptographic implementations and their dependencies receive independent review.',
        ],
      },
      {
        kind: 'callout',
        variant: 'warning',
        title: 'Out of scope for the library',
        text: 'CIKTA cannot, by itself, guarantee security when an endpoint is fully compromised, an authorized user misuses access, a trusted identity is incorrectly issued, or the surrounding application mishandles plaintext after decryption. These risks require controls outside the cryptographic library.',
      },
      { kind: 'h3', text: '1.4 Non-goals' },
      {
        kind: 'list',
        items: [
          'Invent new encryption, hashing, signature, or key-exchange algorithms.',
          'Replace operating-system identity, access-control, or endpoint-security systems.',
          'Guarantee protection on a fully compromised endpoint.',
          'Provide a mechanism for weakening security requirements or silently falling back to obsolete algorithms.',
          'Claim regulatory or FIPS validation without the applicable formal validation.',
        ],
      },
    ],
  },
  {
    id: 'architecture',
    num: '2',
    title: 'Architecture',
    blocks: [
      { kind: 'h3', text: '2.1 Layered design' },
      {
        kind: 'p',
        text: 'CIKTA is organized into logical layers. Each layer has a narrow responsibility and communicates through documented, versioned interfaces.',
      },
      {
        kind: 'table',
        headers: ['Layer', 'Responsibility'],
        rows: [
          ['Application interface', 'Receives application requests and returns typed results.'],
          ['Policy and validation', 'Checks formats, limits, identities, permissions, and protocol requirements.'],
          ['Protocol orchestration', 'Coordinates approved cryptographic operations and binds them to the intended context.'],
          ['Cryptographic services', 'Provides standardized KEM, signature, key-derivation, hashing, and authenticated-encryption services.'],
          ['Key lifecycle', 'Controls key creation requests, versioning, rotation, revocation, and retirement.'],
          ['Protected storage', 'Integrates with approved platform or hardware-backed key storage.'],
          ['Audit and observability', 'Records security events and operational health without recording secrets.'],
        ],
      },
      {
        kind: 'p',
        text: 'The layers are logical boundaries. A particular implementation may use separate processes or services where the security review requires it.',
      },
      { kind: 'h3', text: '2.2 Isolation principles' },
      {
        kind: 'list',
        items: [
          'Components should receive only the permissions and data required for their assigned responsibility.',
          'Sensitive operations should be isolated from unrelated application functionality.',
          'Interfaces between components should use explicit, validated message formats.',
          'Components should not share private key material merely for convenience.',
          'A component failure must not cause another component to skip a required security check.',
          'Security policy should be centrally defined, versioned, and reviewed.',
        ],
      },
      {
        kind: 'callout',
        variant: 'info',
        title: 'Isolation is necessary, not sufficient',
        text: 'Process isolation can reduce the consequences of some application failures, but it does not automatically make a system secure. The isolation model must be validated for the target operating system and deployment environment.',
      },
      { kind: 'h3', text: '2.3 Key separation' },
      {
        kind: 'p',
        text: 'CIKTA defines separate key roles. For example:',
      },
      {
        kind: 'table',
        headers: ['Key role', 'Purpose'],
        rows: [
          ['Identity keys', "Establish an entity's cryptographic identity."],
          ['KEM keys', 'Support shared-secret establishment.'],
          ['Data-encryption keys', 'Protect application data.'],
          ['Key-wrapping keys', 'Protect stored or transported key material.'],
          ['Signing keys', 'Authenticate data and protocol statements.'],
          ['Derivation context', 'Separates cryptographic outputs by purpose, protocol version, and session.'],
        ],
      },
      {
        kind: 'p',
        text: 'A key created for one role must not be reused for another role. Key identifiers and metadata are not substitutes for secret key material and should not expose it.',
      },
    ],
  },
  {
    id: 'algorithms',
    num: '3',
    title: 'Algorithm Choices',
    blocks: [
      {
        kind: 'callout',
        variant: 'note',
        title: 'Algorithm selection is not a security proof',
        text: "CIKTA's proposed algorithm profile uses standardized primitives. Algorithm selection does not, by itself, establish that a complete protocol is secure.",
      },
      { kind: 'h3', text: '3.1 ML-KEM' },
      {
        kind: 'p',
        text: 'ML-KEM is the post-quantum key-encapsulation mechanism standardized in NIST FIPS 203. It is intended to help establish shared secrets in a way designed to resist attacks by cryptographically relevant quantum computers.',
      },
      {
        kind: 'p',
        text: "CIKTA's proposed high-security profile selects ML-KEM-1024. The final implementation must use a reviewed, standards-conforming cryptographic provider and must document its supported parameter sets and validation status.",
      },
      { kind: 'h3', text: '3.2 X25519' },
      {
        kind: 'p',
        text: 'X25519 is a widely deployed elliptic-curve Diffie–Hellman key-agreement function. In CIKTA it is a classical component of the proposed hybrid key-establishment profile.',
      },
      {
        kind: 'p',
        text: 'It is not post-quantum secure on its own. Its role is to provide a second, independently standardized contribution to the hybrid design.',
      },
      { kind: 'h3', text: '3.3 ML-DSA' },
      {
        kind: 'p',
        text: 'ML-DSA is the post-quantum digital-signature standard specified in NIST FIPS 204. CIKTA\u2019s proposed profile selects ML-DSA-65 for post-quantum signature support.',
      },
      {
        kind: 'p',
        text: 'The protocol must define identity binding, signature context, algorithm identifiers, and verification policy. A signature is not proof that an identity was correctly enrolled; identity issuance and trust management remain separate responsibilities.',
      },
      { kind: 'h3', text: '3.4 Ed25519' },
      {
        kind: 'p',
        text: 'Ed25519 is a modern classical digital-signature scheme. In the proposed hybrid profile it complements ML-DSA and supports compatibility with established systems.',
      },
      { kind: 'h3', text: '3.5 AES-256-GCM' },
      {
        kind: 'p',
        text: 'AES-256-GCM is an authenticated-encryption mode standardized by NIST. It provides confidentiality and integrity when used with correctly managed keys, nonces, and authenticated context.',
      },
      {
        kind: 'p',
        text: 'CIKTA implementations must use a vetted provider and enforce the provider\u2019s documented requirements. The library must not expose an unauthenticated \u201craw encryption\u201d mode.',
      },
      { kind: 'h3', text: '3.6 ChaCha20-Poly1305' },
      {
        kind: 'p',
        text: 'ChaCha20-Poly1305 is an authenticated-encryption construction standardized in RFC 8439. It offers an alternative to AES-GCM and can be useful across different hardware environments.',
      },
      {
        kind: 'p',
        text: 'It is not a substitute for correct key, nonce, and message-context management.',
      },
      { kind: 'h3', text: '3.7 Hybrid modes' },
      {
        kind: 'p',
        text: 'CIKTA proposes hybrid key establishment using ML-KEM and X25519, and hybrid signatures using ML-DSA and Ed25519.',
      },
      {
        kind: 'p',
        text: 'The intended policy is that both required components participate in the protocol. A failure in either required component must fail the operation; the system must not silently downgrade to a single component.',
      },
      {
        kind: 'callout',
        variant: 'warning',
        title: 'Hybrid requires a reviewed protocol',
        text: 'A hybrid construction requires a reviewed protocol specification. It must define how component outputs are combined, how identities and protocol context are bound, how algorithm negotiation is authenticated, and how verification policy is enforced. Merely concatenating two algorithm outputs is not a sufficient security design.',
      },
      { kind: 'h3', text: '3.8 Standards references' },
      {
        kind: 'list',
        items: [
          'NIST FIPS 203 — Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM).',
          'NIST FIPS 204 — Module-Lattice-Based Digital Signature Standard (ML-DSA).',
          'RFC 7748 — Elliptic Curves for Security (including X25519).',
          'RFC 8032 — Edwards-Curve Digital Signature Algorithm (EdDSA, including Ed25519).',
          'NIST SP 800-38D — Galois/Counter Mode (GCM).',
          'RFC 8439 — ChaCha20 and Poly1305 for IETF Protocols.',
          'RFC 5869 — HMAC-based Extract-and-Expand Key Derivation Function (HKDF).',
          'FIPS 202 — SHA-3 Standard.',
          'NIST SP 800-90A, SP 800-90B, and SP 800-90C — Random-bit generation and entropy-source guidance.',
        ],
      },
      {
        kind: 'p',
        text: 'The exact algorithm profile, provider, operating mode, and validation status must be recorded for every released implementation.',
      },
    ],
  },
  {
    id: 'key-management',
    num: '4',
    title: 'Key Management',
    blocks: [
      { kind: 'h3', text: '4.1 Lifecycle principles' },
      {
        kind: 'p',
        text: 'Every key has a defined purpose, owner, creation policy, activation period, version, and retirement policy. The lifecycle includes:',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Authorized key-creation request.',
          'Creation through an approved cryptographic provider.',
          'Assignment of a key identifier, purpose, and version.',
          'Protected storage and controlled access.',
          'Use only for the authorized purpose.',
          'Rotation, revocation, or retirement under documented policy.',
          'Secure disposal according to the storage provider and platform requirements.',
        ],
      },
      { kind: 'h3', text: '4.2 Rotation principles' },
      {
        kind: 'p',
        text: 'CIKTA distinguishes between long-term identity keys and short-lived operation keys.',
      },
      {
        kind: 'list',
        items: [
          'Long-term identity keys are rotated according to a managed lifecycle. Their identity and historical-verification implications must be handled explicitly.',
          'Ephemeral or operation-specific key material is scoped to the operation or session defined by the protocol and is not reused outside that scope.',
          'Data-encryption keys are versioned and replaced according to the data-protection policy.',
          'Retired keys must not be silently reactivated.',
        ],
      },
      {
        kind: 'callout',
        variant: 'info',
        title: 'Rotation frequency is a policy decision',
        text: 'Rotation after every operation is not appropriate for every key type. The policy must preserve identity continuity, authorized recovery, and historical verification where required.',
      },
      { kind: 'h3', text: '4.3 Storage encryption and integrity' },
      {
        kind: 'p',
        text: 'Private key material should be stored only through an approved protected-storage provider, such as a suitable operating-system credential facility or hardware-backed key store. The storage design should provide:',
      },
      {
        kind: 'list',
        items: [
          'Access control tied to the intended service or user identity.',
          'Encryption at rest supported by the selected provider.',
          'Integrity protection for key records and metadata.',
          'Version and lifecycle state validation.',
          'Auditable access and administrative changes.',
          'A documented recovery and revocation process.',
        ],
      },
      {
        kind: 'p',
        text: 'CIKTA should prefer non-exportable keys where supported and appropriate. Export or backup capabilities require a separately reviewed policy.',
      },
      { kind: 'h3', text: '4.4 Key-size and format policy' },
      {
        kind: 'p',
        text: 'Key sizes, encoded lengths, and storage limits must be defined per algorithm and format. A single global limit must not accidentally exclude valid standardized key encodings or encourage truncation. The hybrid key bundle limit must account for the combined representation and metadata. No key material may be truncated to satisfy a storage limit.',
      },
    ],
  },
  {
    id: 'language',
    num: '5',
    title: 'CIKTA Programming Language',
    blocks: [
      { kind: 'h3', text: '5.1 Purpose' },
      {
        kind: 'p',
        text: 'CIKTA Script is a proposed declarative language for describing approved cryptographic workflows. It is not intended to be a general-purpose programming language and must not expose low-level cryptographic internals.',
      },
      {
        kind: 'p',
        text: 'Its goals are to make security intent readable, keep policy explicit, and prevent application developers from assembling arbitrary cryptographic sequences.',
      },
      {
        kind: 'callout',
        variant: 'note',
        title: 'Illustrative notation',
        text: 'The syntax below is illustrative documentation notation. It is not an executable language implementation.',
      },
      { kind: 'h3', text: '5.2 Basic syntax and rules' },
      {
        kind: 'p',
        text: 'A CIKTA Script document consists of:',
      },
      {
        kind: 'list',
        items: [
          'A language version declaration.',
          'A named policy.',
          'A workflow declaration.',
          'Typed inputs and outputs.',
          'Explicit validation requirements.',
          'A declared error policy.',
        ],
      },
      {
        kind: 'p',
        text: 'Design rules:',
      },
      {
        kind: 'list',
        items: [
          'Every workflow must declare its input and output types.',
          'Every workflow must select an approved, versioned security profile.',
          'Unrecognized fields or unsupported profile versions must be rejected.',
          'Secret values must be represented by opaque references, not printed values.',
          'A workflow cannot disable mandatory validation or authentication.',
          'A workflow cannot request raw, unauthenticated encryption.',
          'A workflow cannot request an algorithm downgrade.',
          'A workflow cannot define custom cryptographic primitives.',
          'Inputs must have documented size and format limits.',
          'Results must be treated as untrusted until all required checks have succeeded.',
        ],
      },
      { kind: 'h3', text: '5.3 Defining functions' },
      {
        kind: 'p',
        text: 'CIKTA Script uses named workflow declarations. A workflow describes intent and delegates cryptographic work to approved library components.',
      },
      {
        kind: 'code',
        lang: 'cikta',
        caption: 'Illustrative workflow declaration (non-executable specification sketch)',
        text: `language CIKTA-Script 0.1

policy DocumentProtection {
    profile: "hybrid-high"
    authentication: required
    integrity: required
    validation: strict
    failure: reject
}

workflow ProtectDocument {
    input:
        document: ProtectedInput
        recipient: RecipientReference

    require:
        recipient is trusted
        document satisfies declared limits

    operation:
        protect document for recipient
        bind policy and protocol context

    output:
        ProtectedEnvelope
}`,
      },
      {
        kind: 'p',
        text: 'The example is a non-executable specification sketch. It contains no key material and does not define the cryptographic implementation.',
      },
      { kind: 'h3', text: '5.4 Inputs and outputs' },
      {
        kind: 'p',
        text: 'CIKTA Script uses abstract, typed data categories:',
      },
      {
        kind: 'table',
        headers: ['Type', 'Meaning'],
        rows: [
          ['ProtectedInput', 'Application data accepted after format and size validation.'],
          ['RecipientReference', 'Reference to an identity managed by a trusted identity service.'],
          ['ProtectedEnvelope', 'Versioned protected-data container.'],
          ['SignatureRequest', 'Data and context submitted for an approved signing workflow.'],
          ['VerificationResult', 'Structured result of a signature and policy check.'],
          ['KeyReference', 'Opaque reference to a managed key; never the key itself.'],
          ['OperationResult', 'A success result or a documented error.'],
        ],
      },
      {
        kind: 'p',
        text: 'A successful output is returned only after all required validation and cryptographic checks complete. A failed operation must not return a partially accepted protected envelope or plaintext result.',
      },
      { kind: 'h3', text: '5.5 Safe usage patterns' },
      {
        kind: 'list',
        items: [
          'Use managed recipient and key references.',
          'Select only approved, versioned profiles.',
          'Validate data before requesting an operation.',
          'Treat all external envelopes and metadata as untrusted input.',
          'Check the complete operation result before consuming its output.',
          'Keep plaintext handling within the application\u2019s authorized data boundary.',
          'Use explicit context and purpose for each workflow.',
          'Surface errors to the caller without exposing secrets or internal sensitive state.',
        ],
      },
      { kind: 'h3', text: '5.6 Prohibited language capabilities' },
      {
        kind: 'list',
        items: [
          'Direct access to private key bytes or raw shared secrets.',
          'Custom cipher, hash, KEM, or signature definitions.',
          'An option to disable authentication or integrity checks.',
          'An option to ignore signature-verification failures.',
          'An unauthenticated encryption mode.',
          'A security-policy override or silent downgrade.',
          'A command that prints, exports, or logs secret material.',
          'An unrestricted native-code escape mechanism.',
        ],
      },
    ],
  },
  {
    id: 'library',
    num: '6',
    title: 'Library Components',
    blocks: [
      { kind: 'h3', text: '6.1 Library design' },
      {
        kind: 'p',
        text: 'CIKTA is intended to be consumed through a small, typed library API. The public interface should expose high-level operations and opaque references, not low-level secret material. The names below are proposed API names and contracts; they do not imply that these functions are already implemented.',
      },
      { kind: 'h3', text: '6.2 Proposed API' },
      {
        kind: 'table',
        headers: ['API', 'Purpose', 'Successful result'],
        rows: [
          ['CiktaKeyPair.generate()', 'Requests creation of a managed key set for a declared role and profile.', 'Opaque key reference and public metadata.'],
          ['CiktaEncrypt(plaintext, pubkey)', 'Protects validated application data for an authorized recipient.', 'Versioned authenticated envelope.'],
          ['CiktaDecrypt(ciphertext, privkey)', 'Validates and decrypts an envelope for an authorized recipient.', 'Plaintext result only after complete acceptance.'],
          ['CiktaSign(data, privkey)', 'Requests an approved hybrid-signature operation.', 'Versioned signature object and metadata.'],
          ['CiktaVerify(data, signature, pubkey)', 'Verifies the signature and its declared context.', 'Structured verification result.'],
          ['CiktaKEM(pubkey)', 'Requests hybrid key establishment through an approved provider.', 'Opaque session reference and public encapsulation metadata.'],
          ['CiktaRotateKeys(old_keypair)', 'Requests lifecycle rotation for a managed key set.', 'New version reference and lifecycle status.'],
          ['CiktaValidateInput(data)', 'Applies format, type, policy, and size validation.', 'Validation result with safe diagnostic categories.'],
        ],
      },
      {
        kind: 'callout',
        variant: 'warning',
        title: 'Key references, not key bytes',
        text: 'privkey in these conceptual signatures represents an opaque managed-key reference, not private-key bytes. The library must not accept private keys embedded in application source, configuration files, or logs.',
      },
      { kind: 'h3', text: '6.3 Input and output contracts' },
      {
        kind: 'list',
        items: [
          'Inputs are typed, bounded, and validated before use.',
          'Algorithm and format identifiers are explicit and versioned.',
          'Key references must resolve to an authorized key with the required purpose.',
          'Recipient identity and protocol context must be authenticated as required by policy.',
          'External data is treated as untrusted until validation succeeds.',
          'Success results contain only the data required by the caller.',
          'Failure results contain a stable error category and safe diagnostic information.',
          'No component returns partially verified plaintext as a successful result.',
        ],
      },
      {
        kind: 'p',
        text: 'The maximum accepted input size is a policy setting. The initial design target is up to 1 GiB for supported large-object workflows, subject to bounded-memory processing and authenticated chunk/container design. This limit must be validated in the implementation and may be lower for some APIs.',
      },
      { kind: 'h3', text: '6.4 Error handling' },
      {
        kind: 'table',
        headers: ['Error code', 'Meaning'],
        rows: [
          ['KEY_GENERATION_FAILED', 'The approved provider could not complete key creation.'],
          ['ENCRYPTION_FAILED', 'The protection operation did not complete successfully.'],
          ['DECRYPTION_FAILED', 'The envelope could not be accepted and decrypted.'],
          ['SIGNATURE_VERIFICATION_FAILED', 'Required signature verification did not succeed.'],
          ['INVALID_INPUT_FORMAT', 'Input does not conform to the required format or schema.'],
          ['NONCE_REUSE_DETECTED', 'The operation policy detected a nonce lifecycle violation.'],
          ['ENTROPY_FAILURE', 'The approved random-generation service was unavailable or failed its required checks.'],
          ['KEY_ROTATION_FAILED', 'The requested key lifecycle transition did not complete.'],
          ['PROCESS_ISOLATION_FAILURE', 'A required isolation or trusted-component condition was not satisfied.'],
          ['SIDE_CHANNEL_DETECTED', 'Reserved security-event category; not a claim that arbitrary side channels can be reliably detected at runtime.'],
        ],
      },
      {
        kind: 'p',
        text: 'Applications should branch on stable error codes, not parse human-readable diagnostic text. Detailed diagnostics must not disclose private key material, plaintext, secret-derived values, or sensitive internal state.',
      },
      { kind: 'h3', text: '6.5 Component security assumptions' },
      {
        kind: 'table',
        headers: ['Component', 'Security assumptions'],
        rows: [
          ['Key management', 'The configured key provider enforces access control and protects key material.'],
          ['KEM service', 'The cryptographic provider conforms to the selected standard, and the protocol\u2019s hybrid profile has been independently reviewed.'],
          ['Signature service', 'Public keys are correctly bound to trusted identities, and verification policy is enforced by the library, not the caller.'],
          ['AEAD services', 'Nonces are never reused under the same key; context binding is enforced by the protocol layer.'],
          ['Randomness', 'The platform random-bit generator meets the applicable SP 800-90 guidance and passes health checks.'],
          ['Audit layer', 'Event records are tamper-evident and contain no secret material.'],
        ],
      },
    ],
  },
  {
    id: 'examples',
    num: '7',
    title: 'Usage Examples',
    blocks: [
      {
        kind: 'callout',
        variant: 'note',
        title: 'Abstract examples only',
        text: 'The examples below are safe, abstract illustrations of the intended API shape. They contain no real keys, credentials, or protected data, and they are not executable.',
      },
      { kind: 'h3', text: '7.1 Protecting a document for a recipient' },
      {
        kind: 'code',
        lang: 'pseudo',
        caption: 'High-level protection flow (illustrative)',
        text: `// 1. Validate the input before any cryptographic operation.
result = CiktaValidateInput(document)
if not result.accepted:
    handle(result.category)          // e.g. INVALID_INPUT_FORMAT

// 2. Protect the data for a managed recipient reference.
envelope = CiktaEncrypt(document, recipient.keyReference)

// 3. Store or transmit only the versioned envelope.
store(envelope)`,
      },
      { kind: 'h3', text: '7.2 Receiving and opening an envelope' },
      {
        kind: 'code',
        lang: 'pseudo',
        caption: 'High-level decryption flow (illustrative)',
        text: `// Treat the incoming envelope as untrusted input.
check = CiktaValidateInput(envelope)
if not check.accepted:
    reject(check.category)

// Decrypt; the library enforces profile, version, and integrity checks.
outcome = CiktaDecrypt(envelope, myKeyReference)

match outcome:
    case Success(plaintext):
        use(plaintext)               // inside the authorized data boundary
    case Failure(category):
        report(category)             // e.g. DECRYPTION_FAILED — never echo internals`,
      },
      { kind: 'h3', text: '7.3 Signing and verifying with the hybrid profile' },
      {
        kind: 'code',
        lang: 'pseudo',
        caption: 'High-level signature flow (illustrative)',
        text: `signature = CiktaSign(manifest, myKeyReference)

verification = CiktaVerify(manifest, signature, publisher.keyReference)

if verification.valid and verification.policySatisfied:
    accept(manifest)
else:
    reject(verification.category)    // e.g. SIGNATURE_VERIFICATION_FAILED`,
      },
      { kind: 'h3', text: '7.4 Rotating a managed key set' },
      {
        kind: 'code',
        lang: 'pseudo',
        caption: 'High-level rotation flow (illustrative)',
        text: `rotation = CiktaRotateKeys(currentKeySet)

if rotation.status == COMPLETED:
    adopt(rotation.newVersionReference)
    retire(currentKeySet)            // per the documented retirement policy
else:
    alert(rotation.category)         // e.g. KEY_ROTATION_FAILED`,
      },
      { kind: 'h3', text: '7.5 Declaring a workflow in CIKTA Script' },
      {
        kind: 'code',
        lang: 'cikta',
        caption: 'Illustrative workflow with explicit error policy',
        text: `language CIKTA-Script 0.1

policy ArchiveSealing {
    profile: "hybrid-high"
    authentication: required
    integrity: required
    validation: strict
    failure: reject
}

workflow SealArchive {
    input:
        archive: ProtectedInput
        custodian: RecipientReference

    require:
        custodian is trusted
        archive satisfies declared limits

    operation:
        protect archive for custodian
        bind policy and protocol context

    output:
        ProtectedEnvelope
}`,
      },
    ],
  },
  {
    id: 'migration',
    num: '8',
    title: 'Migration Guide',
    blocks: [
      {
        kind: 'p',
        text: 'This guide describes migrating from a classical RSA-based deployment to CIKTA\u2019s hybrid profile, including how to keep a rollback path open during the transition.',
      },
      { kind: 'h3', text: '8.1 Phase 1 — Assessment' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Inventory where RSA keys are used: encryption, signing, or both.',
          'Record each key\u2019s purpose, owner, version, and storage location.',
          'Identify data whose protection lifetime extends into the post-quantum era; prioritize it for migration.',
          'Confirm that dependent systems can carry larger signatures and key encodings (hybrid artifacts are bigger than RSA artifacts).',
        ],
      },
      { kind: 'h3', text: '8.2 Phase 2 — Parallel operation (hybrid mode)' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Generate managed CIKTA key sets for each inventoried role; keep RSA keys in place and unchanged.',
          'Switch the protocol to hybrid mode: both the RSA (or classical) component and the CIKTA hybrid component participate, and both must succeed.',
          'Version every artifact so receivers can tell which mode produced it.',
          'Monitor error rates and performance before changing any policy.',
        ],
      },
      {
        kind: 'callout',
        variant: 'warning',
        title: 'No silent downgrade',
        text: 'During migration, a failure in either component must fail the operation. Falling back to the classical component alone defeats the purpose of the transition.',
      },
      { kind: 'h3', text: '8.3 Phase 3 — Cutover' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Once hybrid operation is stable, retire the classical-only path behind a reviewed policy change.',
          'Rotate data-encryption keys and re-protect or re-wrap long-lived data under the new profile where the data policy requires it.',
          'Revoke RSA keys according to the source system\u2019s lifecycle; do not silently reactivate them.',
        ],
      },
      { kind: 'h3', text: '8.4 Rollback plan' },
      {
        kind: 'list',
        items: [
          'Keep classical keys and verification material available, in their protected storage, until the cutover is formally accepted.',
          'Versioned artifacts allow receivers to process both modes during the rollback window.',
          'Rollback is a deliberate, reviewed policy change — never an automatic response to a failure.',
          'After rollback, investigate the failure, correct it, and re-plan the transition; do not retry blindly.',
        ],
      },
      { kind: 'h3', text: '8.5 Migration checklist' },
      {
        kind: 'table',
        headers: ['Step', 'Owner', 'Exit criterion'],
        rows: [
          ['Key inventory complete', 'Security team', 'Every RSA key has a recorded purpose and owner.'],
          ['CIKTA key sets issued', 'Platform team', 'Managed references exist for each role.'],
          ['Hybrid mode enabled', 'Platform team', 'Both components verified in production traffic.'],
          ['Monitoring baseline', 'Operations', 'Error and latency metrics within expected ranges.'],
          ['Classical path retired', 'Security team', 'Policy change reviewed and accepted.'],
          ['Rollback window closed', 'Security team', 'Classical keys retired per lifecycle policy.'],
        ],
      },
    ],
  },
  {
    id: 'performance',
    num: '9',
    title: 'Performance',
    blocks: [
      {
        kind: 'callout',
        variant: 'note',
        title: 'Illustrative planning figures',
        text: 'The figures below are design-target ranges for capacity planning on general-purpose server hardware. Actual numbers depend on the chosen provider, hardware features, and workload shape, and must be measured for the final implementation.',
      },
      { kind: 'h3', text: '9.1 Expected latency ranges' },
      {
        kind: 'table',
        headers: ['Operation', 'Expected range', 'Notes'],
        rows: [
          ['Hybrid key establishment (CiktaKEM)', '1–5 ms', 'Dominated by ML-KEM encapsulation; X25519 adds little.'],
          ['Hybrid signature generation (CiktaSign)', '2–10 ms', 'ML-DSA-65 dominates; Ed25519 is fast.'],
          ['Hybrid signature verification (CiktaVerify)', '1–6 ms', 'Two verifications under the hybrid profile.'],
          ['AEAD encrypt/decrypt (small payloads)', 'tens of µs', 'AES-256-GCM with hardware support; ChaCha20-Poly1305 where AES acceleration is absent.'],
          ['Envelope validation (CiktaValidateInput)', 'µs to low ms', 'Scales with input size and policy strictness.'],
          ['Key rotation (CiktaRotateKeys)', '10–100 ms', 'Includes lifecycle checks and protected-storage round trips.'],
        ],
      },
      { kind: 'h3', text: '9.2 Artifact sizes' },
      {
        kind: 'table',
        headers: ['Artifact', 'Approximate size', 'Consequence'],
        rows: [
          ['ML-KEM-1024 encapsulation + ciphertext', '≈ 3 KB combined', 'Negligible per-operation overhead.'],
          ['Hybrid signature (ML-DSA-65 + Ed25519)', '≈ 3.4 KB', 'Larger than classical RSA signatures; plan protocol budgets.'],
          ['Hybrid public-key bundle', '≈ 2.6 KB', 'Certificates and handshake messages grow accordingly.'],
        ],
      },
      { kind: 'h3', text: '9.3 Large payloads' },
      {
        kind: 'list',
        items: [
          'Large objects use bounded-memory, authenticated chunked processing; throughput scales with the AEAD and I/O, not with per-chunk key setup.',
          'Target envelope overhead is small and constant per chunk, plus fixed container metadata.',
          'Memory use should stay within a bounded multiple of the chunk size, independent of total object size.',
        ],
      },
    ],
  },
  {
    id: 'assumptions',
    num: '10',
    title: 'Security Assumptions',
    blocks: [
      { kind: 'h3', text: '10.1 Trust boundaries' },
      {
        kind: 'table',
        headers: ['Boundary', 'Assumption'],
        rows: [
          ['Endpoint', 'The host OS, firmware, and trusted execution environment are maintained, patched, and configured per policy.'],
          ['Application', 'The calling application authenticates users and services correctly and handles plaintext only inside its authorized boundary.'],
          ['Identity', 'Identity issuance and revocation are controlled by a trusted identity service outside the library.'],
          ['Key storage', 'Private keys live only in approved protected-storage facilities with enforced access control.'],
          ['Randomness', 'The platform random-bit generator meets applicable SP 800-90 guidance.'],
          ['Supply chain', 'Cryptographic providers and dependencies are pinned, reviewed, and monitored for updates.'],
        ],
      },
      { kind: 'h3', text: '10.2 Environment requirements' },
      {
        kind: 'list',
        items: [
          'A maintained operating system with current security updates.',
          'An approved random-bit source with health checking.',
          'Protected storage (OS credential facility or hardware-backed key store) for all private key material.',
          'A stable clock and monotonic time source for lifecycle and replay policy where the protocol requires it.',
          'Sufficient process or service isolation between the application and key-management duties, as validated for the target platform.',
        ],
      },
      { kind: 'h3', text: '10.3 Constraints' },
      {
        kind: 'list',
        items: [
          'CIKTA does not protect a fully compromised endpoint.',
          'CIKTA does not replace identity management, access control, or endpoint security.',
          'Post-quantum resistance applies to algorithms standardized for that purpose; the broader protocol must also be reviewed as a whole.',
          'Side-channel resilience is pursued through design and implementation review; the runtime event category SIDE_CHANNEL_DETECTED is a reserved reporting label, not a guarantee of detection.',
          'All guarantees are conditional on the documented versions, profiles, and provider validation status.',
        ],
      },
    ],
  },
  {
    id: 'deployment',
    num: '11',
    title: 'Deployment Best Practices',
    blocks: [
      { kind: 'h3', text: '11.1 Isolation' },
      {
        kind: 'list',
        items: [
          'Run key-management duties in a separate process or service from general application logic.',
          'Give each component only the permissions and data its responsibility requires.',
          'Keep private key material non-exportable where the platform supports it.',
          'Validate that the isolation model holds on the target OS and deployment environment.',
        ],
      },
      { kind: 'h3', text: '11.2 Logging and monitoring' },
      {
        kind: 'list',
        items: [
          'Log security events by stable category and correlation identifier — never log keys, plaintext, or secret-derived values.',
          'Record lifecycle events: key creation, rotation, revocation, and retirement, with actor and policy version.',
          'Alert on repeated DECRYPTION_FAILED or SIGNATURE_VERIFICATION_FAILED patterns; they can indicate a problem upstream of the library.',
          'Monitor entropy-source health and protected-storage availability.',
          'Make audit records tamper-evident and retain them per policy.',
        ],
      },
      { kind: 'h3', text: '11.3 Hardening steps' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Enable the strictest approved profile; never configure silent downgrade paths.',
          'Pin and review cryptographic provider versions; track their validation status.',
          'Apply least privilege to service accounts and storage access.',
          'Enforce input limits and strict validation at every boundary.',
          'Test failure behavior deliberately: every required check must fail closed.',
          'Rehearse rotation and rollback procedures before they are needed in production.',
        ],
      },
    ],
  },
  {
    id: 'updates',
    num: '12',
    title: 'Update Strategy',
    blocks: [
      { kind: 'h3', text: '12.1 Versioning' },
      {
        kind: 'list',
        items: [
          'Every envelope, signature, and key record carries explicit format and algorithm identifiers.',
          'Protocol versions are additive: readers accept the documented set and reject anything unknown.',
          'Breaking format changes require a new major protocol version and a reviewed migration path.',
        ],
      },
      { kind: 'h3', text: '12.2 Algorithm updates' },
      {
        kind: 'list',
        items: [
          'New algorithms enter through a documented profile addition, not by replacing records in place.',
          'Old and new profiles can coexist during a transition window; policy decides which is acceptable for new operations.',
          'Deprecations are announced with a timeline; verification of deprecated algorithms ends only after the timeline completes.',
        ],
      },
      { kind: 'h3', text: '12.3 Audit requirements' },
      {
        kind: 'list',
        items: [
          'Independent security review is required before any production release.',
          'Protocol changes — especially hybrid combiners — require re-review of the affected specification.',
          'Provider and dependency updates are reviewed for security advisories before adoption.',
          'Audit records of security-relevant decisions are retained and reviewable.',
        ],
      },
      {
        kind: 'callout',
        variant: 'info',
        title: 'Release gate',
        text: 'No release may ship without a recorded algorithm profile, provider validation status, and the review status of the protocol specification it implements.',
      },
    ],
  },
];
