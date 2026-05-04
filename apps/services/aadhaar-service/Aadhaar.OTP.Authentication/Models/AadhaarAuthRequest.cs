// Folder: Models
using System.Xml.Serialization;

[XmlRoot("Auth")]
public class AadhaarAuthRequest
{
    [XmlAttribute("uid")]
    public string Uid { get; set; }

    [XmlAttribute("rc")]
    public string Rc { get; set; } = "Y";

    [XmlAttribute("tid")]
    public string Tid { get; set; } = "registered";

    [XmlAttribute("ac")]
    public string Ac { get; set; }

    [XmlAttribute("sa")]
    public string Sa { get; set; }

    [XmlAttribute("ver")]
    public string Ver { get; set; }

    [XmlAttribute("txn")]
    public string Txn { get; set; }

    [XmlAttribute("lk")]
    public string Lk { get; set; }

    [XmlElement("Uses")]
    public Uses Uses { get; set; }

    [XmlElement("Device")]
    public Device Device { get; set; }

    [XmlElement("Skey")]
    public Skey Skey { get; set; }

    [XmlElement("Data")]
    public Data Data { get; set; }

    [XmlElement("Hmac")]
    public string Hmac { get; set; }
}

public class Uses
{
    [XmlAttribute("pi")]
    public string Pi { get; set; } = "n";

    [XmlAttribute("pa")]
    public string Pa { get; set; } = "n";

    [XmlAttribute("pfa")]
    public string Pfa { get; set; } = "n";

    [XmlAttribute("bio")]
    public string Bio { get; set; } = "n";

    [XmlAttribute("bt")]
    public string Bt { get; set; }

    [XmlAttribute("pin")]
    public string Pin { get; set; } = "n";

    [XmlAttribute("otp")]
    public string Otp { get; set; } = "y";
}

// For OTP, device details are minimal.
// Referencing Page 12 of the document.
public class Device
{
    [XmlAttribute("rdsId")]
    public string RdsId { get; set; } = "";

    [XmlAttribute("rdsVer")]
    public string RdsVer { get; set; } = "";

    [XmlAttribute("dpId")]
    public string DpId { get; set; } = "";

    [XmlAttribute("dc")]
    public string Dc { get; set; } = "";

    [XmlAttribute("mi")]
    public string Mi { get; set; } = "";

    [XmlAttribute("mc")]
    public string Mc { get; set; } = "";
}


public class Skey
{
    [XmlAttribute("ci")]
    public string Ci { get; set; }

    [XmlText]
    public string Value { get; set; }
}

public class Data
{
    [XmlAttribute("type")]
    public string Type { get; set; } = "X"; // X for XML

    [XmlText]
    public string Value { get; set; }
}