// Lifts the subject out of a photo: swift cutout.swift in.jpg out.png  (macOS 14+, runs on this Mac)
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let image = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let r = request.results?.first else { print("no subject"); exit(1) }
print("subjects:", r.allInstances.count)
let buffer = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: false)
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buffer), to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
