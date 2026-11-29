//! Hardware detection.
//!
//! Nebula reads what the machine actually has so presets and warnings are
//! based on the real GPU/VRAM/RAM instead of a hardcoded demo profile.
//! Windows: one PowerShell/CIM query, with `nvidia-smi` for exact VRAM
//! (Win32_VideoController caps AdapterRAM at 4 GB for large cards).

use serde::Serialize;
use std::process::Command;

const GIB: f64 = 1_073_741_824.0;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Hardware {
    pub gpu: String,
    pub vram_gb: f64,
    pub ram_gb: f64,
    pub cpu: String,
    pub os: String,
    pub driver: String,
    pub page_file: bool,
    pub hags: bool,
}

#[tauri::command]
pub fn detect_hardware() -> Hardware {
    probe()
}

fn unknown() -> Hardware {
    Hardware {
        gpu: "Inconnu".into(),
        vram_gb: 0.0,
        ram_gb: 0.0,
        cpu: "Inconnu".into(),
        os: std::env::consts::OS.to_string(),
        driver: "inconnu".into(),
        page_file: true,
        hags: false,
    }
}

fn text(value: String, fallback: &str) -> String {
    if value.is_empty() {
        fallback.to_string()
    } else {
        value
    }
}

/// Parses the compact JSON produced by the PowerShell probe.
fn parse_report(raw: &str) -> Option<Hardware> {
    let report: serde_json::Value = serde_json::from_str(raw).ok()?;

    let string = |key: &str| {
        report
            .get(key)
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .trim()
            .to_string()
    };
    let number = |key: &str| report.get(key).and_then(|v| v.as_f64()).unwrap_or(0.0);

    let mut gpu = string("gpu");
    let mut driver = string("driver");
    let mut vram_gb = (number("vram") / GIB * 2.0).round() / 2.0;

    let smi = string("nv");
    if !smi.is_empty() {
        let parts: Vec<&str> = smi.split(',').map(str::trim).collect();
        if let Some(name) = parts.first().filter(|n| !n.is_empty()) {
            gpu = (*name).to_string();
        }
        if let Some(mib) = parts.get(1).and_then(|m| m.parse::<f64>().ok()) {
            vram_gb = (mib / 1024.0 * 10.0).round() / 10.0;
        }
        if let Some(version) = parts.get(2).filter(|v| !v.is_empty()) {
            driver = (*version).to_string();
        }
    }

    Some(Hardware {
        gpu: text(gpu, "GPU inconnu"),
        vram_gb: if vram_gb.is_finite() && vram_gb > 0.0 { vram_gb } else { 0.0 },
        // Windows reports slightly less than the marketed size (31.5 → 32 Go).
        ram_gb: (number("ram") / GIB).ceil(),
        cpu: text(string("cpu"), "CPU inconnu"),
        os: text(string("os"), "Système inconnu"),
        driver: text(driver, "inconnu"),
        page_file: report.get("pageFile").and_then(|v| v.as_bool()).unwrap_or(true),
        // Missing HwSchMode means "not configured"; Windows 11 defaults to on.
        hags: report.get("hags").and_then(|v| v.as_i64()).map(|mode| mode == 2).unwrap_or(true),
    })
}

#[cfg(windows)]
fn probe() -> Hardware {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    let output = Command::new("powershell")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-Command",
            SCRIPT,
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output();

    match output {
        Ok(out) if out.status.success() => {
            parse_report(&String::from_utf8_lossy(&out.stdout)).unwrap_or_else(unknown)
        }
        _ => unknown(),
    }
}

#[cfg(not(windows))]
fn probe() -> Hardware {
    unknown()
}

#[cfg(windows)]
const SCRIPT: &str = "$ErrorActionPreference='SilentlyContinue'; $g=Get-CimInstance Win32_VideoController | Where-Object { $_.Name -notmatch 'Microsoft|Basic Display|Remote' } | Select-Object -First 1; $c=Get-CimInstance Win32_ComputerSystem; $p=Get-CimInstance Win32_Processor | Select-Object -First 1; $o=Get-CimInstance Win32_OperatingSystem; $pf=[bool](Get-CimInstance Win32_PageFileUsage); $h=Get-ItemProperty 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers' -Name HwSchMode; $nv=''; if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) { $nv = (& nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv,noheader,nounits | Select-Object -First 1) }; [pscustomobject]@{gpu=$g.Name; vram=$g.AdapterRAM; driver=$g.DriverVersion; cpu=$p.Name; ram=$c.TotalPhysicalMemory; os=$o.Caption; pageFile=$pf; hags=$h.HwSchMode; nv=$nv} | ConvertTo-Json -Compress";

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn prefers_nvidia_smi_for_exact_vram() {
        let raw = r#"{"gpu":"NVIDIA GeForce RTX 2000 Ada Generation Laptop GPU","vram":4293918720,"driver":"31.0.15.3623","cpu":"Intel(R) Core(TM) Ultra 9 185H","ram":33623474176,"os":"Microsoft Windows 11 Professionnel","pageFile":true,"hags":2,"nv":"NVIDIA GeForce RTX 2000 Ada Generation Laptop GPU, 8188, 551.86"}"#;
        let hw = parse_report(raw).expect("rapport lisible");

        assert_eq!(hw.gpu, "NVIDIA GeForce RTX 2000 Ada Generation Laptop GPU");
        assert!((hw.vram_gb - 8.0).abs() < 0.1, "VRAM : {}", hw.vram_gb);
        assert_eq!(hw.driver, "551.86");
        assert!((hw.ram_gb - 32.0).abs() < 1.0, "RAM : {}", hw.ram_gb);
        assert!(hw.page_file);
        assert!(hw.hags);
    }

    #[test]
    fn falls_back_to_adapter_ram_without_nvidia_smi() {
        let raw = r#"{"gpu":"AMD Radeon RX 6600","vram":8589934592,"driver":"23.9.1","cpu":"Ryzen 5 5600","ram":17179869184,"os":"Windows 10","pageFile":false,"hags":0,"nv":""}"#;
        let hw = parse_report(raw).expect("rapport lisible");

        assert!((hw.vram_gb - 8.0).abs() < 0.2, "VRAM : {}", hw.vram_gb);
        assert!(!hw.page_file);
        assert!(!hw.hags);
    }
}
