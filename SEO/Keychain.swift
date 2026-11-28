import Foundation
import Security

// Secrets enter and leave through pipes, never through process arguments.
do {
    let input = FileHandle.standardInput.readDataToEndOfFile()
    guard let request = try JSONSerialization.jsonObject(with: input) as? [String: String],
          let account = request["account"], let operation = request["operation"] else {
        exit(2)
    }
    let query: [String: Any] = [
        kSecClass as String: kSecClassGenericPassword,
        kSecAttrService as String: "ch.le-objet.search-console",
        kSecAttrAccount as String: account
    ]
    switch operation {
    case "get":
        var lookup = query
        lookup[kSecReturnData as String] = true
        lookup[kSecMatchLimit as String] = kSecMatchLimitOne
        var item: CFTypeRef?
        let status = SecItemCopyMatching(lookup as CFDictionary, &item)
        if status == errSecItemNotFound { exit(3) }
        guard status == errSecSuccess, let data = item as? Data else { exit(4) }
        FileHandle.standardOutput.write(data)
    case "set":
        guard let value = request["value"]?.data(using: .utf8) else { exit(2) }
        let attributes = [kSecValueData as String: value]
        var status = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
        if status == errSecItemNotFound {
            var insert = query
            insert[kSecValueData as String] = value
            insert[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
            status = SecItemAdd(insert as CFDictionary, nil)
        }
        guard status == errSecSuccess else { exit(4) }
    case "delete":
        let status = SecItemDelete(query as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else { exit(4) }
    default: exit(2)
    }
} catch { exit(2) }
