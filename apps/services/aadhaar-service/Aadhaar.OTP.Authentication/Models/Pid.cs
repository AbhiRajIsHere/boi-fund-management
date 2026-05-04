// Folder: Models
using System.Xml.Serialization;

[XmlRoot("Pid")]
public class Pid
{
    [XmlAttribute("ts")]
    public string Ts { get; set; }

    [XmlAttribute("ver")]
    public string Ver { get; set; }

    [XmlElement("Pv")]
    public Pv Pv { get; set; }
}

// Pv (PIN Value) element holds the OTP
// Referencing Page 20 of the document.
public class Pv
{
    [XmlAttribute("otp")]
    public string Otp { get; set; }
}