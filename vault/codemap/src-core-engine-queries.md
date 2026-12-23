---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2322行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L659 **export** fn `canTapAbility`
- L669 **export** fn `tapAbilitySources`
- L677 **export** fn `gearsOn`
- L682 **export** fn `matchFace`
- L708 **export** interface `ActiveStatic`
- L715 **export** fn `activeStatics`
- L719 fn `activeStaticsImpl`
- L742 **export** fn `abilitiesIgnored`
- L752 fn `faceUpShieldsIgnored`
- L756 fn `turnIgnored`
- L770 fn `permanentIgnores`
- L781 **export** fn `spellEffectsIgnored`
- L788 fn `namedIgnored`
- L797 **export** fn `cardLabel`
- L814 **export** fn `shieldTriggerIgnored`
- L831 **export** fn `shieldTriggerLocked`
- L839 fn `ownerMatches`
- L843 fn `appliesToCreature`
- L853 fn `mergeKeywords`
- L873 **export** fn `keywords`
- L877 fn `keywordsImpl`
- L905 **export** fn `withoutAttackLocks`
- L911 **export** fn `ignoresAttackLocks`
- L915 **export** fn `power`
- L921 fn `staticPower`
- L931 fn `powerImpl`
- L957 **export** fn `foeCutCandidates`
- L961 **export** fn `breakerCount`
- L982 fn `justDiving`
- L989 **export** fn `isUntargetable`
- L1005 **export** fn `cannotBeAttacked`
- L1011 **export** fn `oncePerTurnCostMods`
- L1032 **export** fn `effectiveCost`
- L1040 fn `effectiveCostImpl`
- L1140 fn `civFloor`
- L1145 **export** fn `evolveCount`
- L1150 fn `bestEvolveTotal`
- L1157 **export** fn `tapDiscount`
- L1163 **export** fn `usesHyperEnergy`
- L1175 **export** fn `sasageruCandidates`
- L1187 **export** fn `minimalSacrifice`
- L1202 **export** fn `playLimitReached`
- L1217 **export** fn `isAura`
- L1222 **export** fn `gearEvolutionBases`
- L1226 **export** fn `isCrossGear`
- L1231 **export** fn `isGrCard`
- L1236 **export** fn `canCross`
- L1246 **export** fn `openDeckTop`
- L1251 **export** fn `cannotLeaveNow`
- L1262 **export** fn `cuteness`
- L1268 **export** fn `cannotLose`
- L1278 **export** fn `handProtected`
- L1283 **export** fn `forcedAttackers`
- L1289 **export** const `sharesGraveSpellCiv`
- L1297 **export** fn `entryBlocked`
- L1317 **export** fn `useBlocked`
- L1337 **export** fn `freeCross`
- L1342 **export** fn `crossCost`
- L1355 **export** fn `crossPayment`
- L1365 **export** fn `playRestriction`
- L1415 **export** fn `isSummoningSick`
- L1424 **export** fn `canAttackWith`
- L1428 fn `canAttackWithImpl`
- L1451 **export** fn `attackTargets`
- L1460 fn `attackTargetsImpl`
- L1523 **export** fn `blockersFor`
- L1556 fn `wantsPermanent`
- L1560 **export** fn `targetCandidates`
- L1592 **export** fn `faceUpShieldCards`
- L1596 **export** fn `countQuantity`
- L1637 **export** fn `evalCondition`
- L1911 fn `simpleSpec`
- L1916 **export** fn `multiEvolveSpec`
- L1921 **export** fn `evolveSourceCandidates`
- L1939 fn `slotsMatch`
- L1945 **export** fn `validEvolveSources`
- L1957 **export** fn `defaultEvolveSources`
- L1985 **export** fn `evolutionBases`
- L2007 fn `matchesEvolvesFrom`
- L2016 **export** fn `canBeEvolutionSource`
- L2030 **export** fn `choosePayment`
- L2038 **export** fn `untappedPaySources`
- L2046 **export** fn `manaNumber`
- L2052 **export** fn `payMana`
- L2108 fn `assignCivs`
- L2126 **export** fn `altCost`
- L2137 fn `altCostBase`
- L2164 **export** fn `altPayment`
- L2171 fn `spellUnpayable`
- L2175 **export** fn `altPlaysOf`
- L2192 **export** fn `altUsable`
- L2208 **export** fn `canPlayAlt`
- L2216 **export** fn `fushigiCandidates`
- L2220 **export** fn `canPlay`
- L2224 fn `canPlayImpl`
- L2245 **export** fn `untappedManaCount`
- L2250 **export** fn `resolvingSpells`
- L2257 **export** fn `handCards`
- L2264 **export** fn `zoneList`
- L2268 **export** fn `isIdle`
- L2272 **export** fn `instancesIn`
- L2277 **export** fn `swapOf`
- L2286 **export** fn `attackSwapCandidates`
- L2318 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1639 · and:1641 · or:1643 · compare:1645 · enteredRaceThisTurn:1652 · attackedThisTurn:1654 · linkedWith:1656 · extraTurnNow:1662 · selfIsEvolution:1664 · summonedThisTurn:1670 · otherBrokeThisTurn:1672 · castThisTurn:1674 · turnTally:1676 · chosenDistinctNames:1694 · didNot:1698 · leftBattleThisTurn:1700 · shieldLeftThisTurn:1702 · gravePutThisTurn:1704 · enteredFreeThisTurn:1706 · nthAttackThisTurn:1708 · enteredNamedThisTurn:1710 · firstAttackThisTurn:1712 · crossed:1714 · entry:1718 · castByName:1727 · godLinked:1729 · shieldForce:1731 · selfPower:1735 · paidWithRace:1740 · hadUnderCost:1742 · godLinkCount:1744 · selfMatches:1746 · attackingPlayer:1748 · shieldAddedThisTurn:1750 · discardedThisTurn:1752 · destroyedThisTurn:1754 · attackingCreature:1757 · abareAttack:1759 · firstOwnDestroyed:1763 · selfAttacking:1765 · civsInBattle:1767 · hostAlsoGear:1779 · otherEquipped:1783 · firstOfName:1785 · gearAttached:1787 · ownPowerLargest:1791 · underHas:1795 · chosenLostBattle:1797 · leftTapped:1799 · manaMoreThanFoe:1801 · soulKinds:1803 · chosenTotalCost:1805 · otherAwokeThisTurn:1807 · goingSecond:1809 · enteredLastOwnTurn:1811 · leftByFoeEffect:1813 · ownFirstTurn:1815 · sameNameCount:1817 · battleWinsThisTurn:1821 · brokeThisAttack:1823 · brokeShieldThisTurn:1825 · selfTapped:1827 · wonBattleThisTurn:1830 · selfEnteredThisTurn:1832 · attackedWithPower:1834 · subjectEnteredFree:1838 · enteredThisTurn:1843 · hasAura:1847 · olCrossed:1851 · underCount:1855 · opponentTurn:1857 · inExtraTurn:1859 · selfUnattackedThisTurn:1861 · firstAttackOnMe:1863 · shieldsBrokenThisTurn:1865 · playedFreeThisTurn:1867 · enteredByRevolution:1871 · usedThisTurn:1873 · chosenMatches:1875 · selfEnteredByAlt:1880 · selfHyper:1883 · selfHasWeapon:1885 · selfFirstTap:1887 · selfAttackCount:1888 · selfSealed:1893 · manaPutThisTurn:1895 · selfUntappedAtStart:1897 · firstTapThisTurn:1899

