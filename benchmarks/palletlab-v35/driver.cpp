#include "pal/packer.hpp"
#include "pal/generator.hpp"
#include <chrono>
#include <iostream>
#include <iomanip>
#include <limits>
using namespace pal;
void plan(std::vector<Box> boxes,Rules rules,int seed){
  PalletSpec spec;
  auto start=std::chrono::steady_clock::now();
  std::vector<std::vector<Placement>> pallets;
  while(!boxes.empty()){
    auto r=packExtremePoints(boxes,spec,rules,EPOptions{8,static_cast<uint32_t>(seed)});
    if(r.pallet.placements().empty()) throw std::runtime_error("no progress");
    pallets.push_back(r.pallet.placements());boxes=r.unplaced;
  }
  auto ms=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-start).count();
  std::cout<<"{\"ms\":"<<ms<<",\"pallets\":[";
  bool first=true;
  for(auto& p:pallets){if(!first)std::cout<<",";first=false;std::cout<<"[";bool f=true;
    for(auto& b:p){if(!f)std::cout<<",";f=false;auto a=b.aabb();
      std::cout<<"["<<b.box.id<<","<<a.min.x<<","<<a.min.y<<","<<a.min.z<<","<<a.sizeX()<<","<<a.sizeY()<<","<<a.sizeZ()<<"]";}
    std::cout<<"]";
  }
  std::cout<<"]}";
}
int main(){
 std::cout<<std::setprecision(12);
 for(int n:{40,70})for(int seed=1;seed<=50;seed++){
  auto boxes=generateBoxes(n,seed);std::cout<<"{\"n\":"<<n<<",\"seed\":"<<seed<<",\"boxes\":[";
  for(size_t i=0;i<boxes.size();i++){if(i)std::cout<<",";auto b=boxes[i];std::cout<<"["<<b.id<<","<<b.w<<","<<b.d<<","<<b.h<<","<<b.weight<<"]";}
  std::cout<<"],\"native\":";plan(boxes,Rules{},seed);
  Rules aligned;aligned.minSupportRatio=1;aligned.loadFactor=std::numeric_limits<double>::infinity();
  std::cout<<",\"aligned\":";plan(boxes,aligned,seed);
  Rules strict;strict.minSupportRatio=1;
  std::cout<<",\"strict\":";plan(boxes,strict,seed);
  std::cout<<"}\n";
 }
}
